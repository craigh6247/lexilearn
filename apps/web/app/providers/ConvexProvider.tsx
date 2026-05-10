'use client';

import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { ConvexReactClient } from 'convex/react';
import { type ReactNode, useMemo } from 'react';

const FALLBACK_URL = 'https://placeholder.convex.cloud';

const isConvexConfigured = (url: string | undefined): boolean =>
  typeof url === 'string' && url.length > 0 && !url.includes('placeholder');

export const ConvexProvider = ({ children }: { children: ReactNode }) => {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL ?? FALLBACK_URL;
  const client = useMemo(() => new ConvexReactClient(url), [url]);
  if (!isConvexConfigured(process.env.NEXT_PUBLIC_CONVEX_URL)) {
    // Convex not configured — render children but skip the auth provider so the
    // app keeps working in pre-deploy / unconfigured environments. Real deploy
    // requires `bunx convex dev` once and `NEXT_PUBLIC_CONVEX_URL` set.
    return <>{children}</>;
  }
  return <ConvexAuthProvider client={client}>{children}</ConvexAuthProvider>;
};

export const isConvexLive = (): boolean => isConvexConfigured(process.env.NEXT_PUBLIC_CONVEX_URL);
