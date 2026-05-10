import { describe, expect, it } from 'bun:test';
import { defaultPackId, getPack, hasPack, listPacks, packs } from '../src/registry.ts';

describe('registry', () => {
  it('ships at least the two v1.0 packs (FR-CP-03)', () => {
    expect(packs.length).toBeGreaterThanOrEqual(2);
    expect(hasPack('lang-spanish')).toBe(true);
    expect(hasPack('domain-compsci')).toBe(true);
  });

  it('default pack id is registered', () => {
    expect(hasPack(defaultPackId)).toBe(true);
  });

  it('getPack throws for an unknown id', () => {
    expect(() => getPack('does-not-exist')).toThrow(/no content pack/i);
  });

  it('getPack returns the pack matching id', () => {
    expect(getPack('lang-spanish').id).toBe('lang-spanish');
    expect(getPack('domain-compsci').id).toBe('domain-compsci');
  });

  it('listPacks returns one entry per registered pack', () => {
    const list = listPacks();
    expect(list).toHaveLength(packs.length);
    for (const entry of list) {
      expect(entry.id).toBeTruthy();
      expect(entry.displayName).toBeTruthy();
      expect(entry.type).toBeTruthy();
    }
  });

  it('every pack has a unique id', () => {
    const ids = new Set(packs.map((p) => p.id));
    expect(ids.size).toBe(packs.length);
  });
});
