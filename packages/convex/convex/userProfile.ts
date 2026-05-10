import { getAuthUserId } from '@convex-dev/auth/server';
import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

const requireUser = async (
  ctx: { auth: { getUserIdentity: () => Promise<unknown> } } & {
    // biome-ignore lint/suspicious/noExplicitAny: Convex ctx typing leaks here; auth helper returns Id<'users'>.
    auth: any;
  },
): Promise<string> => {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error('Not authenticated');
  return userId as unknown as string;
};

export const get = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const profile = await ctx.db
      .query('userProfile')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .unique();
    return profile;
  },
});

const DEFAULT_PROFILE = {
  packId: 'lang-spanish',
  level: 'A1',
  topicTags: [] as readonly string[],
  fontPref: 'OpenDyslexic' as const,
  sizePref: 'default' as const,
  themePref: 'cream' as const,
  cloudModeOptIn: false,
};

export const ensure = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    const existing = await ctx.db
      .query('userProfile')
      .withIndex('by_user', (q) => q.eq('userId', userId as never))
      .unique();
    if (existing) return existing._id;
    return ctx.db.insert('userProfile', {
      userId: userId as never,
      ...DEFAULT_PROFILE,
      topicTags: [],
    });
  },
});

export const setLevel = mutation({
  args: { level: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const profile = await ctx.db
      .query('userProfile')
      .withIndex('by_user', (q) => q.eq('userId', userId as never))
      .unique();
    if (!profile) throw new Error('No profile — call ensure() first');
    await ctx.db.patch(profile._id, { level: args.level });
  },
});

export const setPack = mutation({
  args: { packId: v.string() },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const profile = await ctx.db
      .query('userProfile')
      .withIndex('by_user', (q) => q.eq('userId', userId as never))
      .unique();
    if (!profile) throw new Error('No profile — call ensure() first');
    await ctx.db.patch(profile._id, { packId: args.packId });
  },
});

export const setTopicTags = mutation({
  args: { topicTags: v.array(v.string()) },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const profile = await ctx.db
      .query('userProfile')
      .withIndex('by_user', (q) => q.eq('userId', userId as never))
      .unique();
    if (!profile) throw new Error('No profile — call ensure() first');
    await ctx.db.patch(profile._id, { topicTags: args.topicTags });
  },
});

export const setUiPrefs = mutation({
  args: {
    fontPref: v.optional(v.union(v.literal('OpenDyslexic'), v.literal('Atkinson Hyperlegible'))),
    sizePref: v.optional(
      v.union(v.literal('default'), v.literal('large'), v.literal('extra-large')),
    ),
    themePref: v.optional(v.union(v.literal('cream'), v.literal('dark'))),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const profile = await ctx.db
      .query('userProfile')
      .withIndex('by_user', (q) => q.eq('userId', userId as never))
      .unique();
    if (!profile) throw new Error('No profile — call ensure() first');
    const patch: Record<string, unknown> = {};
    if (args.fontPref) patch.fontPref = args.fontPref;
    if (args.sizePref) patch.sizePref = args.sizePref;
    if (args.themePref) patch.themePref = args.themePref;
    await ctx.db.patch(profile._id, patch);
  },
});
