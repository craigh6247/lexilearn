import type { Backend } from './messages.ts';

/**
 * Boot-time WebGPU capability check (NFR-06). Returns 'webgpu' if a non-null
 * adapter is available, 'wasm' otherwise. Pure function with an injectable root
 * for testing.
 */
export const detectBackend = async (
  gpuRoot: { gpu?: { requestAdapter: () => Promise<unknown> } } = typeof navigator !== 'undefined'
    ? (navigator as { gpu?: { requestAdapter: () => Promise<unknown> } })
    : {},
): Promise<Backend> => {
  try {
    const gpu = gpuRoot.gpu;
    if (!gpu || typeof gpu.requestAdapter !== 'function') return 'wasm';
    const adapter = await gpu.requestAdapter();
    return adapter ? 'webgpu' : 'wasm';
  } catch {
    return 'wasm';
  }
};
