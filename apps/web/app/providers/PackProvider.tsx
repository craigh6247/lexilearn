'use client';

import { type ContentPack, defaultPackId, getPack, hasPack } from '@lexilearn/content';
import { useSearchParams } from 'next/navigation';
import { Suspense, createContext, useContext, useMemo, type ReactNode } from 'react';

interface PackContextValue {
  readonly pack: ContentPack;
  readonly packId: string;
}

const PackContext = createContext<PackContextValue | null>(null);

const PackProviderInner = ({ children }: { children: ReactNode }) => {
  const params = useSearchParams();
  const requested = params?.get('pack');
  const packId = requested && hasPack(requested) ? requested : defaultPackId;
  const value = useMemo<PackContextValue>(() => ({ pack: getPack(packId), packId }), [packId]);
  return <PackContext.Provider value={value}>{children}</PackContext.Provider>;
};

export const PackProvider = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={null}>
    <PackProviderInner>{children}</PackProviderInner>
  </Suspense>
);

export const usePack = (): PackContextValue => {
  const ctx = useContext(PackContext);
  if (!ctx) throw new Error('usePack must be used within PackProvider');
  return ctx;
};
