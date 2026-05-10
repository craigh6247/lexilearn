import { describe, expect, it } from 'bun:test';
import { fsrsScheduler } from '../src/fsrs.ts';
import { deserializeSrsState, serializeSrsState } from '../src/serialize.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('fsrsScheduler', () => {
  it('initialises a brand-new card as due immediately', () => {
    const t0 = 1_700_000_000_000;
    const state = fsrsScheduler.init(t0);
    expect(state.algorithm).toBe('fsrs');
    expect(state.stateVersion).toBe(1);
    expect(state.dueAt).toBe(t0);
    expect(fsrsScheduler.due(state, t0)).toBe(true);
  });

  it('"easy" rating extends the interval significantly', () => {
    const t0 = 1_700_000_000_000;
    const initial = fsrsScheduler.init(t0);
    const next = fsrsScheduler.next(initial, 'easy', t0);
    expect(next.dueAt).toBeGreaterThan(t0);
    // Easy on a new card should push at least a day out
    expect(next.dueAt - t0).toBeGreaterThanOrEqual(DAY_MS);
  });

  it('"missed" rating shortens the interval vs continuing with "easy"', () => {
    const t0 = 1_700_000_000_000;
    // Establish a card with a real interval by graduating it
    let state = fsrsScheduler.init(t0);
    for (let i = 0; i < 4; i++) {
      state = fsrsScheduler.next(state, 'easy', state.dueAt);
    }
    const reviewedAt = state.dueAt;
    const continueEasy = fsrsScheduler.next(state, 'easy', reviewedAt);
    const missedNow = fsrsScheduler.next(state, 'missed', reviewedAt);
    expect(missedNow.dueAt - reviewedAt).toBeLessThan(continueEasy.dueAt - reviewedAt);
  });

  it('"easy" reviews grow the interval monotonically over a streak', () => {
    let state = fsrsScheduler.init(1_700_000_000_000);
    let prevInterval = 0;
    for (let i = 0; i < 5; i++) {
      const reviewedAt = state.dueAt;
      const next = fsrsScheduler.next(state, 'easy', reviewedAt);
      const interval = next.dueAt - reviewedAt;
      expect(interval).toBeGreaterThanOrEqual(prevInterval);
      prevInterval = interval;
      state = next;
    }
  });

  it('records lastReviewedAt after a review', () => {
    const t0 = 1_700_000_000_000;
    const initial = fsrsScheduler.init(t0);
    expect(initial.lastReviewedAt).toBeUndefined();
    const next = fsrsScheduler.next(initial, 'got-it', t0);
    expect(next.lastReviewedAt).toBe(t0);
  });

  it('due() returns false before dueAt and true after', () => {
    const t0 = 1_700_000_000_000;
    const reviewed = fsrsScheduler.next(fsrsScheduler.init(t0), 'easy', t0);
    expect(fsrsScheduler.due(reviewed, t0)).toBe(false);
    expect(fsrsScheduler.due(reviewed, reviewed.dueAt)).toBe(true);
    expect(fsrsScheduler.due(reviewed, reviewed.dueAt + 1)).toBe(true);
  });

  it('serialize round-trip preserves state', () => {
    const t0 = 1_700_000_000_000;
    const state = fsrsScheduler.next(fsrsScheduler.init(t0), 'got-it', t0);
    const round = deserializeSrsState(serializeSrsState(state));
    expect(round).toEqual(state);
    // And the round-tripped state can drive another review
    const after = fsrsScheduler.next(round, 'easy', round.dueAt);
    expect(after.dueAt).toBeGreaterThan(round.dueAt);
  });

  it('rejects malformed serialized state', () => {
    expect(() => deserializeSrsState('null')).toThrow();
    expect(() => deserializeSrsState('{"foo":"bar"}')).toThrow();
    expect(() =>
      deserializeSrsState('{"algorithm":"unknown","stateVersion":1,"dueAt":0}'),
    ).toThrow();
  });

  it('exposes algorithm discriminator', () => {
    expect(fsrsScheduler.algorithm).toBe('fsrs');
  });
});
