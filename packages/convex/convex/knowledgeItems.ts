import { getAuthUserId } from '@convex-dev/auth/server';
import { v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import { mutation, query } from './_generated/server';

const ITEM_FIELDS = {
  packId: v.string(),
  term: v.string(),
  definition: v.string(),
  exampleUsage: v.string(),
  topicTag: v.string(),
  level: v.string(),
  source: v.union(v.literal('auto'), v.literal('manual')),
} as const;

export const list = query({
  args: {
    packId: v.string(),
    topicTag: v.optional(v.string()),
    levelFilter: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const indexed = args.topicTag
      ? ctx.db.query('knowledgeItems').withIndex('by_user_pack_topic', (q) =>
          q
            .eq('userId', userId)
            .eq('packId', args.packId)
            .eq('topicTag', args.topicTag as string),
        )
      : ctx.db
          .query('knowledgeItems')
          .withIndex('by_user_pack', (q) => q.eq('userId', userId).eq('packId', args.packId));
    const rows = await indexed.collect();
    if (!args.levelFilter || args.levelFilter.length === 0) return rows;
    const allowed = new Set(args.levelFilter);
    return rows.filter((r) => allowed.has(r.level));
  },
});

export const add = mutation({
  args: ITEM_FIELDS,
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    return ctx.db.insert('knowledgeItems', {
      userId,
      addedAt: Date.now(),
      ...args,
    });
  },
});

export const addMany = mutation({
  args: { items: v.array(v.object(ITEM_FIELDS)) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const now = Date.now();
    const ids: Id<'knowledgeItems'>[] = [];
    for (const item of args.items) {
      const id = await ctx.db.insert('knowledgeItems', { userId, addedAt: now, ...item });
      ids.push(id);
    }
    return ids;
  },
});

export const update = mutation({
  args: {
    id: v.id('knowledgeItems'),
    term: v.optional(v.string()),
    definition: v.optional(v.string()),
    exampleUsage: v.optional(v.string()),
    topicTag: v.optional(v.string()),
    level: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== userId) throw new Error('Not found');
    const { id, ...patch } = args;
    const sanitised = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    await ctx.db.patch(id, sanitised);
  },
});

export const remove = mutation({
  args: { id: v.id('knowledgeItems') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== userId) throw new Error('Not found');
    // Cascade — drop the SRS state row too.
    const srs = await ctx.db
      .query('srsState')
      .withIndex('by_item', (q) => q.eq('knowledgeItemId', args.id))
      .unique();
    if (srs) await ctx.db.delete(srs._id);
    await ctx.db.delete(args.id);
  },
});
