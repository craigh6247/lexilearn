/**
 * Cloud LLM proxy — Anthropic Messages API. See OpenAI route handler for
 * the protective pattern; this is the same shape pointing at the Claude API.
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
  return NextResponse.json(
    { error: 'Cloud LLM stub — wire up provider key in your deployment to enable.' },
    { status: 501 },
  );
}
