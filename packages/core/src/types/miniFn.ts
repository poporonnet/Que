import type { Result } from "@mikuroxina/mini-fn";

export type PromiseResult<E, T> = Promise<Result.Result<E, T>>;
