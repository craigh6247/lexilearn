/**
 * Pluggable spaced-repetition scheduler interface (PRD OQ-2 / ARCHITECTURE.md OQ-2).
 * The default implementation is FSRS via ts-fsrs (./fsrs.ts). SM-2 or any future
 * algorithm can implement the same interface and be swapped in via Convex schema's
 * `algorithm` discriminator without touching call sites.
 */

/** Learner self-rating after each card. Maps to FR-PM-04. */
export type Rating = 'easy' | 'got-it' | 'hard' | 'missed';

/**
 * Opaque per-item scheduling state. Stored as a JSON blob on the srs_state row.
 * Different algorithms have different shapes; consumers must not introspect.
 * Use serialize.ts to encode/decode for persistence.
 */
export interface SrsState {
  readonly algorithm: 'fsrs' | 'sm2';
  readonly stateVersion: number;
  /** Algorithm-specific opaque payload. */
  readonly payload: unknown;
  /** Next review time in epoch milliseconds. Indexed in Convex for the "due" query. */
  readonly dueAt: number;
  /** Last review time in epoch milliseconds, or undefined if not yet reviewed. */
  readonly lastReviewedAt?: number;
}

export interface SrsScheduler {
  readonly algorithm: 'fsrs' | 'sm2';
  /** Initialise scheduling state for a brand-new item. `now` defaults to Date.now(). */
  init(now?: number): SrsState;
  /** Apply a learner rating to existing state and return the new state. */
  next(state: SrsState, rating: Rating, now?: number): SrsState;
  /** Whether an item is due for review at the given moment. */
  due(state: SrsState, now?: number): boolean;
}
