import Resend from '@auth/core/providers/resend';
import { convexAuth } from '@convex-dev/auth/server';

/**
 * Convex Auth functions. Email magic-link via Resend (per the user's M3
 * preference). The Resend API key must be set in the Convex deployment env:
 *
 *   bunx convex env set AUTH_RESEND_KEY <key>
 *   bunx convex env set AUTH_RESEND_FROM 'LexiLearn <hello@yourdomain>'
 */
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Resend({
      from: process.env.AUTH_RESEND_FROM ?? 'LexiLearn <onboarding@resend.dev>',
    }),
  ],
});
