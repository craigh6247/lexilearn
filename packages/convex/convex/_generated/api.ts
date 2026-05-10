// STUB — replaced by Convex codegen on first `bunx convex dev`.
// Approximates the api object for client typing during pre-deploy development.
import type { FunctionReference } from 'convex/server';

type AnyFn = FunctionReference<'query' | 'mutation' | 'action', 'public', any, any>;

export const api: Record<string, Record<string, AnyFn>> = {} as never;
export const internal: Record<string, Record<string, AnyFn>> = {} as never;
