import { getAuthUserId } from '@convex-dev/auth/server';
import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

const PAUSE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // FR-TT-09

export const start = mutation({
  args: { packId: v.string(), topicTag: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    return ctx.db.insert('sessions', {
      userId,
      packId: args.packId,
      topicTag: args.topicTag,
      startedAt: Date.now(),
      transcript: '[]',
      confirmedItemIds: [],
    });
  },
});

export const updateTranscript = mutation({
  args: { id: v.id('sessions'), transcript: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const row = await ctx.db.get(args.id);
    if (!row || row.userId !== userId) throw new Error('Session not found');
    await ctx.db.patch(args.id, { transcript: args.transcript });
  },
});

export const pause = mutation({
  args: { id: v.id('sessions') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const row = await ctx.db.get(args.id);
    if (!row || row.userId !== userId) throw new Error('Session not found');
    await ctx.db.patch(args.id, { pausedAt: Date.now() });
  },
});

export const resume = mutation({
  args: { id: v.id('sessions') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const row = await ctx.db.get(args.id);
    if (!row || row.userId !== userId) throw new Error('Session not found');
    if (!row.pausedAt) return; // Not paused.
    if (Date.now() - row.pausedAt > PAUSE_TTL_MS) {
      throw new Error('Paused session expired (>7 days)');
    }
    await ctx.db.patch(args.id, { pausedAt: undefined });
  },
});

export const end = mutation({
  args: {
    id: v.id('sessions'),
    confirmedItemIds: v.array(v.id('knowledgeItems')),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const row = await ctx.db.get(args.id);
    if (!row || row.userId !== userId) throw new Error('Session not found');
    await ctx.db.patch(args.id, {
      endedAt: Date.now(),
      confirmedItemIds: args.confirmedItemIds,
    });
  },
});

export const recent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const limit = args.limit ?? 10;
    return ctx.db
      .query('sessions')
      .withIndex('by_user_started', (q) => q.eq('userId', userId))
      .order('desc')
      .take(limit);
  },
});
