import type { ContentPack } from './types.ts';
import { langSpanish } from './packs/lang-spanish.ts';
import { domainCompsci } from './packs/domain-compsci.ts';

/**
 * Central pack registry. Adding a new pack means: create one file in ./packs/,
 * then add one line below. No worker, schema, or UI change required (FR-CP-02).
 */
export const packs: readonly ContentPack[] = [langSpanish, domainCompsci];

export const defaultPackId = 'lang-spanish';

export const getPack = (id: string): ContentPack => {
  const pack = packs.find((p) => p.id === id);
  if (!pack) throw new Error(`No content pack registered with id: ${id}`);
  return pack;
};

export const hasPack = (id: string): boolean => packs.some((p) => p.id === id);

export const listPacks = (): readonly {
  id: string;
  displayName: string;
  type: ContentPack['type'];
}[] => packs.map((p) => ({ id: p.id, displayName: p.displayName, type: p.type }));
