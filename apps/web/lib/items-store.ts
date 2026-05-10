/**
 * Local fallback for the knowledge-items list when Convex isn't configured.
 * Real persistence runs through Convex (M3); this keeps the page functional
 * for development without a deployment. Switching to Convex queries when the
 * client is configured is handled by the consuming hook.
 */

import type { KnowledgeItemCandidate } from '@lexilearn/content';

export interface LocalItem extends KnowledgeItemCandidate {
  readonly id: string;
  readonly source: 'auto' | 'manual';
  readonly addedAt: number;
  readonly packId: string;
}

const STORAGE_KEY = 'lexilearn:items:v1';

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

export const localItemsStore = {
  list: (packId: string): LocalItem[] => read().filter((i) => i.packId === packId),
  add: (
    packId: string,
    candidate: KnowledgeItemCandidate,
    source: 'auto' | 'manual',
  ): LocalItem => {
    const item: LocalItem = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      packId,
      source,
      addedAt: Date.now(),
      ...candidate,
    };
    write([item, ...read()]);
    return item;
  },
  addMany: (
    packId: string,
    candidates: readonly KnowledgeItemCandidate[],
    source: 'auto' | 'manual',
  ): readonly LocalItem[] => {
    const created = candidates.map<LocalItem>((c) => ({
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      packId,
      source,
      addedAt: Date.now(),
      ...c,
    }));
    write([...created, ...read()]);
    return created;
  },
  remove: (id: string): void => {
    write(read().filter((i) => i.id !== id));
  },
};
