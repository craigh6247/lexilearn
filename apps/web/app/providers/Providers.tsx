'use client';

import type { ReactNode } from 'react';
import { BackendProvider } from './BackendProvider.tsx';
import { ConvexProvider } from './ConvexProvider.tsx';
import { LlmProvider } from './LlmProvider.tsx';
import { PackProvider } from './PackProvider.tsx';
import { SettingsProvider } from './SettingsProvider.tsx';
import { SttProvider } from './SttProvider.tsx';
import { TtsProvider } from './TtsProvider.tsx';

export const Providers = ({ children }: { children: ReactNode }) => (
  <ConvexProvider>
    <SettingsProvider>
      <PackProvider>
        <BackendProvider>
          <LlmProvider>
            <SttProvider>
              <TtsProvider>{children}</TtsProvider>
            </SttProvider>
          </LlmProvider>
        </BackendProvider>
      </PackProvider>
    </SettingsProvider>
  </ConvexProvider>
);
