/**
 * Convex Auth — email magic-link provider. Configured per Convex Auth docs.
 * The active provider is wired in convex/auth.ts (the actual functions);
 * this file is the JWT issuer config Convex needs at boot.
 */
export default {
  providers: [
    {
      domain: process.env.CONVEX_SITE_URL ?? 'http://localhost:3000',
      applicationID: 'lexilearn',
    },
  ],
};
