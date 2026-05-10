'use client';

import type { ReactNode } from 'react';
import { BackendProvider } from './BackendProvider.tsx';
import { LlmProvider } from './LlmProvider.tsx';
import { PackProvider } from './PackProvider.tsx';
import { SttProvider } from './SttProvider.tsx';
import { TtsProvider } from './TtsProvider.tsx';

export const Providers = ({ children }: { children: ReactNode }) => (
  <PackProvider>
    <BackendProvider>
      <LlmProvider>
        <SttProvider>
          <TtsProvider>{children}</TtsProvider>
        </SttProvider>
      </LlmProvider>
    </BackendProvider>
  </PackProvider>
);
