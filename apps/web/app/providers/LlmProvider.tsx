'use client';

import type { LlmAdapter, ProgressReport } from '@lexilearn/workers';
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useBackend } from './BackendProvider.tsx';

// Gemma 4 E2B (multimodal: text + audio) via Transformers.js v4. Matches the
// webml-community Gemma 4 WebGPU reference space.
// https://huggingface.co/spaces/webml-community/Gemma-4-WebGPU
// ~1.5–2GB download (q4f16 decoder), then cached in the browser Cache API.
const DEFAULT_MODEL_ID = 'onnx-community/gemma-4-E2B-it-ONNX';

type Status = 'idle' | 'loading' | 'ready' | 'error';

interface LlmContextValue {
  readonly status: Status;
  readonly progress: ProgressReport | undefined;
  readonly error: string | undefined;
  readonly modelId: string;
  /** Initialise the adapter (model download starts). Idempotent. */
  ensureReady: () => Promise<void>;
  /** Available only when status === 'ready'. */
  readonly adapter: LlmAdapter | undefined;
}

const LlmContext = createContext<LlmContextValue | null>(null);

export const LlmProvider = ({ children }: { children: ReactNode }) => {
  const { backend } = useBackend();
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState<ProgressReport | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const adapterRef = useRef<LlmAdapter | null>(null);
  const initInFlightRef = useRef<Promise<void> | null>(null);

  const ensureReady = useCallback(async () => {
    if (!backend) {
      throw new Error('Backend detection still in flight; wait until it resolves.');
    }
    if (adapterRef.current && status === 'ready') return;
    if (initInFlightRef.current) return initInFlightRef.current;
    setStatus('loading');
    setError(undefined);
    initInFlightRef.current = (async () => {
      try {
        // Lazy chunk — keeps WebLLM (and onnxruntime via the worker entry) out
        // of the page entry bundle.
        const mod = await import('@lexilearn/workers/llm');
        const adapter = mod.createLlmAdapter();
        adapterRef.current = adapter;
        await adapter.init({
          backend,
          modelId: DEFAULT_MODEL_ID,
          onProgress: (report) => setProgress(report),
        });
        setStatus('ready');
        setProgress(undefined);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setStatus('error');
        adapterRef.current = null;
      } finally {
        initInFlightRef.current = null;
      }
    })();
    return initInFlightRef.current;
  }, [backend, status]);

  useEffect(
    () => () => {
      adapterRef.current?.terminate();
      adapterRef.current = null;
    },
    [],
  );

  const value = useMemo<LlmContextValue>(
    () => ({
      status,
      progress,
      error,
      modelId: DEFAULT_MODEL_ID,
      ensureReady,
      adapter: status === 'ready' && adapterRef.current ? adapterRef.current : undefined,
    }),
    [status, progress, error, ensureReady],
  );

  return <LlmContext.Provider value={value}>{children}</LlmContext.Provider>;
};

export const useLlm = (): LlmContextValue => {
  const ctx = useContext(LlmContext);
  if (!ctx) throw new Error('useLlm must be used within LlmProvider');
  return ctx;
};
