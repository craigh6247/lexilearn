import { getAuthUserId } from '@convex-dev/auth/server';
import { fsrsScheduler } from '@lexilearn/srs';
import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

const SCHEDULER = fsrsScheduler;

export const due = query({
  args: { packId: v.string(), now: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const now = args.now ?? Date.now();
    const rows = await ctx.db
      .query('srsState')
      .withIndex('by_user_pack_due', (q) =>
        q.eq('userId', userId).eq('packId', args.packId).lte('dueAt', now),
      )
      .collect();
    return rows;
  },
});

export const dueCount = query({
  args: { packId: v.string(), now: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return 0;
    const now = args.now ?? Date.now();
    const rows = await ctx.db
      .query('srsState')
      .withIndex('by_user_pack_due', (q) =>
        q.eq('userId', userId).eq('packId', args.packId).lte('dueAt', now),
      )
      .collect();
    return rows.length;
  },
});

export const init = mutation({
  args: { knowledgeItemId: v.id('knowledgeItems'), packId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const existing = await ctx.db
      .query('srsState')
      .withIndex('by_item', (q) => q.eq('knowledgeItemId', args.knowledgeItemId))
      .unique();
    if (existing) return existing._id;
    const now = Date.now();
    const fresh = SCHEDULER.init(now);
    return ctx.db.insert('srsState', {
      userId,
      knowledgeItemId: args.knowledgeItemId,
      packId: args.packId,
      algorithm: 'fsrs',
      stateVersion: fresh.stateVersion,
      payload: fresh.payload,
      dueAt: fresh.dueAt,
    });
  },
});

export const recordReview = mutation({
  args: {
    knowledgeItemId: v.id('knowledgeItems'),
    rating: v.union(v.literal('easy'), v.literal('got-it'), v.literal('hard'), v.literal('missed')),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const row = await ctx.db
      .query('srsState')
      .withIndex('by_item', (q) => q.eq('knowledgeItemId', args.knowledgeItemId))
      .unique();
    if (!row || row.userId !== userId) throw new Error('SRS row not found');
    const next = SCHEDULER.next(
      {
        algorithm: row.algorithm,
        stateVersion: row.stateVersion,
        payload: row.payload,
        dueAt: row.dueAt,
        ...(row.lastReviewedAt !== undefined ? { lastReviewedAt: row.lastReviewedAt } : {}),
      },
      args.rating,
    );
    await ctx.db.patch(row._id, {
      payload: next.payload,
      dueAt: next.dueAt,
      ...(next.lastReviewedAt !== undefined ? { lastReviewedAt: next.lastReviewedAt } : {}),
    });
    return next.dueAt;
  },
});
