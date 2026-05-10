/**
 * Local fallback for the knowledge-items list AND their SRS state when Convex
 * isn't configured. Real persistence runs through Convex (M3); this keeps the
 * app testable end-to-end on a fresh machine before the user sets up Convex.
 */

import type { KnowledgeItemCandidate } from '@lexilearn/content';
import { type Rating, type SrsState, fsrsScheduler } from '@lexilearn/srs';

export interface LocalItem extends KnowledgeItemCandidate {
  readonly id: string;
  readonly source: 'auto' | 'manual';
  readonly addedAt: number;
  readonly packId: string;
  /** SRS scheduling state for this item. Initialised on insert. */
  readonly srs: SrsState;
}

const STORAGE_KEY = 'lexilearn:items:v2';

const read = (): LocalItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalItem[]) : [];
  } catch {
    return [];
  }
};

const write = (items: readonly LocalItem[]): void => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

const newId = (): string => `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const buildItem = (
  packId: string,
  candidate: KnowledgeItemCandidate,
  source: 'auto' | 'manual',
): LocalItem => ({
  id: newId(),
  packId,
  source,
  addedAt: Date.now(),
  ...candidate,
  srs: fsrsScheduler.init(),
});

export const localItemsStore = {
  list: (packId: string): LocalItem[] => read().filter((i) => i.packId === packId),
  due: (packId: string, now: number = Date.now()): LocalItem[] =>
    read().filter((i) => i.packId === packId && fsrsScheduler.due(i.srs, now)),
  add: (
    packId: string,
    candidate: KnowledgeItemCandidate,
    source: 'auto' | 'manual',
  ): LocalItem => {
    const item = buildItem(packId, candidate, source);
    write([item, ...read()]);
    return item;
  },
  addMany: (
    packId: string,
    candidates: readonly KnowledgeItemCandidate[],
    source: 'auto' | 'manual',
  ): readonly LocalItem[] => {
    const created = candidates.map((c) => buildItem(packId, c, source));
    write([...created, ...read()]);
    return created;
  },
  remove: (id: string): void => {
    write(read().filter((i) => i.id !== id));
  },
  recordReview: (id: string, rating: Rating): void => {
    const all = read();
    const i = all.findIndex((x) => x.id === id);
    if (i === -1) return;
    const target = all[i];
    if (!target) return;
    const next = fsrsScheduler.next(target.srs, rating);
    const updated: LocalItem = { ...target, srs: next };
    const after = [...all];
    after[i] = updated;
    write(after);
  },
};
