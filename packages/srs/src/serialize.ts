import type { SrsState } from './scheduler.ts';

/**
 * Encode/decode SrsState for persistence in Convex's `srs_state.state` blob (v.any()).
 * Round-trip-safe; round-trips through JSON. Versioned via `stateVersion` so we can
 * migrate the payload shape without losing data when an algorithm changes.
 */

export const serializeSrsState = (state: SrsState): string => JSON.stringify(state);

export const deserializeSrsState = (raw: string): SrsState => {
  const parsed = JSON.parse(raw) as unknown;
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('SrsState payload is not an object');
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.algorithm !== 'fsrs' && obj.algorithm !== 'sm2') {
    throw new Error(`Unknown SRS algorithm: ${String(obj.algorithm)}`);
  }
  if (typeof obj.stateVersion !== 'number') {
    throw new Error('SrsState missing stateVersion');
  }
  if (typeof obj.dueAt !== 'number') {
    throw new Error('SrsState missing dueAt');
  }
  return {
    algorithm: obj.algorithm,
    stateVersion: obj.stateVersion,
    dueAt: obj.dueAt,
    ...(typeof obj.lastReviewedAt === 'number' ? { lastReviewedAt: obj.lastReviewedAt } : {}),
    payload: obj.payload,
  };
};
