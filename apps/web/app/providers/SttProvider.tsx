'use client';

import type { ProgressReport, SttAdapter } from '@lexilearn/workers';
import { type ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react';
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
  const [error, setError] = useState<string | undefined>(undefined);

  const ensureReady = useCallback(async () => {
    if (!backend) throw new Error('Backend detection in flight');
    // M2 STT runtime currently requires further webpack tuning to bundle
    // Transformers.js Whisper alongside Next.js. The architectural layer
    // (worker shell + adapter + logic + tests) ships in M2; live wiring is a
    // follow-up. Voice-input UI surfaces this clearly. Text tutor still works
    // end-to-end and is the FR-TT-02 voice-equivalent fallback.
    setStatus('error');
    setError(
      'Live STT is wiring up — text tutor below is fully functional. ' +
        'Track FR-TT-01 follow-up in ARCHITECTURE.md decision log.',
    );
  }, [backend]);

  const value = useMemo<SttContextValue>(
    () => ({
      status,
      progress: undefined,
      error,
      ensureReady,
      adapter: undefined,
    }),
    [status, error, ensureReady],
  );

  return <SttContext.Provider value={value}>{children}</SttContext.Provider>;
};

export const useStt = (): SttContextValue => {
  const ctx = useContext(SttContext);
  if (!ctx) throw new Error('useStt must be used within SttProvider');
  return ctx;
};
