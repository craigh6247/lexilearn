// STUB — replaced by Convex codegen on first `bunx convex dev` run.
// Provides loose types so TS compiles before Convex has been initialised.
// DO NOT commit hand edits to actual `_generated/*` after running convex dev.

import type { GenericMutationCtx, GenericQueryCtx } from 'convex/server';
import {
  type ActionBuilder,
  type DefaultFunctionArgs,
  type MutationBuilder,
  type QueryBuilder,
  actionGeneric,
  mutationGeneric,
  queryGeneric,
} from 'convex/server';
import type schema from '../schema.ts';

type DataModel = typeof schema extends { tables: infer T } ? T : Record<string, unknown>;

export const query: QueryBuilder<DataModel, 'public'> = queryGeneric;
export const mutation: MutationBuilder<DataModel, 'public'> = mutationGeneric;
export const action: ActionBuilder<DataModel, 'public'> = actionGeneric;
export const internalQuery: QueryBuilder<DataModel, 'internal'> = queryGeneric;
export const internalMutation: MutationBuilder<DataModel, 'internal'> = mutationGeneric;
export const internalAction: ActionBuilder<DataModel, 'internal'> = actionGeneric;

export type QueryCtx = GenericQueryCtx<DataModel>;
export type MutationCtx = GenericMutationCtx<DataModel>;
export type Args = DefaultFunctionArgs;
