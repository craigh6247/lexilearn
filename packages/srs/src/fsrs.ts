import {
  type Card,
  type FSRS,
  type Grade,
  Rating as FsrsRating,
  createEmptyCard,
  fsrs,
} from 'ts-fsrs';
import type { Rating, SrsScheduler, SrsState } from './scheduler.ts';

const STATE_VERSION = 1;

const RATING_MAP: Record<Rating, Grade> = {
  missed: FsrsRating.Again,
  hard: FsrsRating.Hard,
  'got-it': FsrsRating.Good,
  easy: FsrsRating.Easy,
};

const engine: FSRS = fsrs();

const cardFromState = (state: SrsState): Card => {
  if (state.algorithm !== 'fsrs') {
    throw new Error(`fsrsScheduler received non-fsrs state: ${state.algorithm}`);
  }
  if (state.stateVersion !== STATE_VERSION) {
    throw new Error(`Unsupported FSRS stateVersion: ${state.stateVersion}`);
  }
  // The payload was produced by a previous .next() call below — round-trip safe.
  const raw = state.payload as Record<string, unknown>;
  const due = new Date(state.dueAt);
  const lastReview = state.lastReviewedAt ? new Date(state.lastReviewedAt) : undefined;
  return {
    due,
    stability: raw.stability as number,
    difficulty: raw.difficulty as number,
    elapsed_days: raw.elapsed_days as number,
    scheduled_days: raw.scheduled_days as number,
    reps: raw.reps as number,
    lapses: raw.lapses as number,
    state: raw.state as Card['state'],
    ...(lastReview ? { last_review: lastReview } : {}),
  };
};

const stateFromCard = (card: Card): SrsState => ({
  algorithm: 'fsrs',
  stateVersion: STATE_VERSION,
  dueAt: card.due.getTime(),
  ...(card.last_review ? { lastReviewedAt: card.last_review.getTime() } : {}),
  payload: {
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
  },
});

export const fsrsScheduler: SrsScheduler = {
  algorithm: 'fsrs',
  init(now = Date.now()) {
    const card = createEmptyCard(new Date(now));
    return stateFromCard(card);
  },
  next(state, rating, now = Date.now()) {
    const card = cardFromState(state);
    const result = engine.next(card, new Date(now), RATING_MAP[rating]);
    return stateFromCard(result.card);
  },
  due(state, now = Date.now()) {
    return state.dueAt <= now;
  },
};
