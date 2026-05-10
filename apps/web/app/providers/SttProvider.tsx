'use client';

import type { ProgressReport, SttAdapter } from '@lexilearn/workers';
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

type Status = 'idle' | 'loading' | 'ready' | 'error';

interface SttContextValue {
  readonly status: Status;
  readonly progress: ProgressReport | undefined;
  readonly error: string | undefined;
  ensureReady: () => Promise<void>;
  readonly adapter: SttAdapter | undefined;
}

const SttContext = createContext<SttContextValue | null>(null);

export const SttProvider = ({ children }: { children: ReactNode }) => {
  const { backend } = useBackend();
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState<ProgressReport | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const adapterRef = useRef<SttAdapter | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const ensureReady = useCallback(async () => {
    if (!backend) throw new Error('Backend detection in flight');
    if (adapterRef.current && status === 'ready') return;
    if (inFlightRef.current) return inFlightRef.current;
    setStatus('loading');
    setError(undefined);
    inFlightRef.current = (async () => {
      try {
        // Lazy chunk — keeps Transformers.js out of the page entry bundle so
        // the home/dashboard/items/practice routes don't pay its cost.
        const mod = await import('@lexilearn/workers/stt');
        const adapter = mod.createSttAdapter();
        adapterRef.current = adapter;
        await adapter.init({ backend, onProgress: (r) => setProgress(r) });
        setStatus('ready');
        setProgress(undefined);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setStatus('error');
        adapterRef.current = null;
      } finally {
        inFlightRef.current = null;
      }
    })();
    return inFlightRef.current;
  }, [backend, status]);

  useEffect(
    () => () => {
      adapterRef.current?.terminate();
      adapterRef.current = null;
    },
    [],
  );

  const value = useMemo<SttContextValue>(
    () => ({
      status,
      progress,
      error,
      ensureReady,
      adapter: status === 'ready' && adapterRef.current ? adapterRef.current : undefined,
    }),
    [status, progress, error, ensureReady],
  );

  return <SttContext.Provider value={value}>{children}</SttContext.Provider>;
};

export const useStt = (): SttContextValue => {
  const ctx = useContext(SttContext);
  if (!ctx) throw new Error('useStt must be used within SttProvider');
  return ctx;
};
