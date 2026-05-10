'use client';

import type { ReactNode } from 'react';
import { BackendProvider } from './BackendProvider.tsx';
import { LlmProvider } from './LlmProvider.tsx';
import { PackProvider } from './PackProvider.tsx';

export const Providers = ({ children }: { children: ReactNode }) => (
  <PackProvider>
    <BackendProvider>
      <LlmProvider>{children}</LlmProvider>
    </BackendProvider>
  </PackProvider>
);
