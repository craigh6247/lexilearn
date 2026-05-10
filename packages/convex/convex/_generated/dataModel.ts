// STUB — replaced by Convex codegen on first `bunx convex dev`.
import type { GenericId } from 'convex/values';

export type Id<T extends string> = GenericId<T>;
export type Doc<T extends string> = { _id: Id<T>; _creationTime: number } & Record<string, unknown>;
