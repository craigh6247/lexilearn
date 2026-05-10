'use client';

import { type Backend, detectBackend } from '@lexilearn/workers';
import { type ReactNode, createContext, useContext, useEffect, useState } from 'react';

interface BackendContextValue {
  /** undefined while detection is in flight. */
  readonly backend: Backend | undefined;
}

const BackendContext = createContext<BackendContextValue>({ backend: undefined });

export const BackendProvider = ({ children }: { children: ReactNode }) => {
  const [backend, setBackend] = useState<Backend | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    void detectBackend().then((b) => {
      if (!cancelled) setBackend(b);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return <BackendContext.Provider value={{ backend }}>{children}</BackendContext.Provider>;
};

export const useBackend = (): BackendContextValue => useContext(BackendContext);
