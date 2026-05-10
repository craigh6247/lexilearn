'use client';

import { type TtsAdapter, createTtsAdapter } from '@lexilearn/workers';
import { type ReactNode, createContext, useContext, useMemo } from 'react';

const TtsContext = createContext<TtsAdapter | null>(null);

export const TtsProvider = ({ children }: { children: ReactNode }) => {
  const adapter = useMemo(() => createTtsAdapter(), []);
  return <TtsContext.Provider value={adapter}>{children}</TtsContext.Provider>;
};

export const useTts = (): TtsAdapter => {
  const ctx = useContext(TtsContext);
  if (!ctx) throw new Error('useTts must be used within TtsProvider');
  return ctx;
};
