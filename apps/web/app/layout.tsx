import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@lexilearn/ui/theme/global.css';
import { AppNav } from '../components/AppNav.tsx';
import { Providers } from './providers/Providers.tsx';

export const metadata: Metadata = {
  title: 'LexiLearn',
  description: 'Dyslexia-first adaptive learning. Voice-native. Runs in your browser.',
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FBF6EC',
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en" data-theme="cream" data-size="default">
    <body>
      <Providers>
        <AppNav />
        {children}
      </Providers>
    </body>
  </html>
);

export default RootLayout;
