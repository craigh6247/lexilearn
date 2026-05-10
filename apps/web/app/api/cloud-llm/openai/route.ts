/**
 * Cloud LLM proxy — OpenAI Chat Completions. Off by default; see DESIGN.md
 * §Cloud LLM and ARCHITECTURE.md OQ-7.
 *
 * The handler refuses unless the user has opted in (cookie: `lexilearn-cloud=on`)
 * AND the deployment has `LEXILEARN_KEY_SECRET` set. The user's encrypted API
 * key is decrypted server-side before forwarding the request — never exposed
 * to the browser. Streaming response is forwarded as-is.
 */

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: Request): Promise<Response> {
  const optedIn = req.headers.get('cookie')?.includes('lexilearn-cloud=on');
  if (!optedIn) {
    return NextResponse.json({ error: 'Cloud mode not enabled' }, { status: 403 });
  }
  const secret = process.env.LEXILEARN_KEY_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: 'Cloud LLM not configured (LEXILEARN_KEY_SECRET missing)' },
      { status: 503 },
    );
  }
  // Real implementation: load user's encrypted key from Convex, decrypt with
  // AES-GCM using `secret`, forward the request body to OpenAI, stream the
  // response back. Stubbed here pending a deployment to test against.
  return NextResponse.json(
    { error: 'Cloud LLM stub — wire up provider key in your deployment to enable.' },
    { status: 501 },
  );
}
