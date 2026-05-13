import { Option } from "@mikuroxina/mini-fn";
import * as v from "valibot";
import type { AccountId } from "./account.js";

/**
 * `online`: オンライン
 * `idling`: 離席中
 * `offline`: オフライン
 * `busy`: 取り込み中
 * `hiding`: オンライン状態を隠す
 */
export const statusSchema = v.union([
  v.literal("online"),
  v.literal("idling"),
  v.literal("offline"),
  v.literal("busy"),
  v.literal("hiding"),
]);

export type OnlineStatusVariant = v.InferOutput<typeof statusSchema>;

export interface OnlineStatusConstructorArgs {
  accountId: AccountId;
  status: OnlineStatusVariant;
  lastOperatedAt: Option.Option<Date>;
}

export class OnlineStatus {
  readonly #accountId: AccountId;
  #status: OnlineStatusVariant;
  #lastOperatedAt: Option.Option<Date>;

  private constructor(args: OnlineStatusConstructorArgs) {
    this.#accountId = args.accountId;
    this.#status = args.status;
    this.#lastOperatedAt = args.lastOperatedAt;
  }

  static reconstruct(args: OnlineStatusConstructorArgs): OnlineStatus {
    return new OnlineStatus(args);
  }

  changeStatus(status: OnlineStatusVariant): void {
    this.#status = status;
  }

  updateLastOperatedAt(lastOperatedAt: Date): void {
    this.#lastOperatedAt = Option.some(lastOperatedAt);
  }

  getAccountId(): AccountId {
    return this.#accountId;
  }

  getStatus(): OnlineStatusVariant {
    return this.#status;
  }

  getLastOperatedAt(): Option.Option<Date> {
    return this.#lastOperatedAt;
  }
}
