import { describe, expect, it } from 'bun:test';
import { detectBackend } from '../src/capability.ts';

describe('detectBackend', () => {
  it('returns "webgpu" when an adapter is returned', async () => {
    const root = { gpu: { requestAdapter: async () => ({}) } };
    expect(await detectBackend(root)).toBe('webgpu');
  });

  it('returns "wasm" when the adapter is null', async () => {
    const root = { gpu: { requestAdapter: async () => null } };
    expect(await detectBackend(root)).toBe('wasm');
  });

  it('returns "wasm" when navigator.gpu is undefined', async () => {
    expect(await detectBackend({})).toBe('wasm');
  });

  it('returns "wasm" when requestAdapter throws (e.g. permission denied)', async () => {
    const root = {
      gpu: {
        requestAdapter: async () => {
          throw new Error('blocked');
        },
      },
    };
    expect(await detectBackend(root)).toBe('wasm');
  });
});
