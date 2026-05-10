import { authTables } from '@convex-dev/auth/server';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

/**
 * Domain-agnostic schema (ARCHITECTURE.md §5, PRD §7.6).
 * - `packId` namespaces every row to a Content Pack (FR-CP-04).
 * - `level` is a string, not an enum, so different packs can use different
 *   level scales (CEFR vs custom seniority labels per OQ-10).
 * - SRS scheduling state lives in its own table (`srsState`) keyed by
 *   `knowledgeItemId` — keeps the `knowledgeItems` row small and lets us
 *   migrate scheduling algorithms (FSRS / SM-2) without touching items.
 */
export default defineSchema({
  ...authTables,

  userProfile: defineTable({
    userId: v.id('users'),
    packId: v.string(),
    level: v.string(),
    topicTags: v.array(v.string()),
    fontPref: v.union(v.literal('OpenDyslexic'), v.literal('Atkinson Hyperlegible')),
    sizePref: v.union(v.literal('default'), v.literal('large'), v.literal('extra-large')),
    themePref: v.union(v.literal('cream'), v.literal('dark')),
    cloudModeOptIn: v.boolean(),
    encryptedCloudKey: v.optional(v.string()),
  }).index('by_user', ['userId']),

  knowledgeItems: defineTable({
    userId: v.id('users'),
    packId: v.string(),
    term: v.string(),
    definition: v.string(),
    exampleUsage: v.string(),
    topicTag: v.string(),
    level: v.string(),
    source: v.union(v.literal('auto'), v.literal('manual')),
    addedAt: v.number(),
  })
    .index('by_user_pack', ['userId', 'packId'])
    .index('by_user_pack_topic', ['userId', 'packId', 'topicTag'])
    .index('by_user_pack_added', ['userId', 'packId', 'addedAt']),

  srsState: defineTable({
    userId: v.id('users'),
    knowledgeItemId: v.id('knowledgeItems'),
    packId: v.string(),
    algorithm: v.union(v.literal('fsrs'), v.literal('sm2')),
    stateVersion: v.number(),
    /** Algorithm-specific opaque payload (encoded SrsState.payload). */
    payload: v.any(),
    /** Indexed for the dashboard "due today" query (PRD FR-PM-08). */
    dueAt: v.number(),
    lastReviewedAt: v.optional(v.number()),
  })
    .index('by_user_pack_due', ['userId', 'packId', 'dueAt'])
    .index('by_item', ['knowledgeItemId']),

  sessions: defineTable({
    userId: v.id('users'),
    packId: v.string(),
    topicTag: v.string(),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
    /** Serialised exchange list ({speaker, text}[]) — small enough to inline. */
    transcript: v.string(),
    /** Confirmed item ids (extracted by the LLM and approved by the user). */
    confirmedItemIds: v.array(v.id('knowledgeItems')),
    /** Set when paused; sessions expire 7 days later (FR-TT-09). */
    pausedAt: v.optional(v.number()),
  })
    .index('by_user_started', ['userId', 'startedAt'])
    .index('by_user_paused', ['userId', 'pausedAt']),

  collections: defineTable({
    userId: v.id('users'),
    packId: v.string(),
    name: v.string(),
    itemIds: v.array(v.id('knowledgeItems')),
    createdAt: v.number(),
  }).index('by_user_pack', ['userId', 'packId']),
});
