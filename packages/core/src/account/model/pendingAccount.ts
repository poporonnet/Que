import { Option, Result } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import * as v from "valibot";
import { idGenerator } from "#/id/idGenerator.js";
import { Account, type AccountId, accountNameSchema } from "./account.js";
import type { AccountEvent } from "./event/accountEvents.js";
import { accountEventFactory } from "./event/accountEvents.js";

export type PendingAccountId = ID<PendingAccount>;

interface PendingAccountConstructorArgs {
  id: PendingAccountId;
}

export class PendingAccount {
  #events: AccountEvent[];

  readonly #id: PendingAccountId;

  private constructor(
    args: PendingAccountConstructorArgs,
    events: AccountEvent[] = [],
  ) {
    this.#id = args.id;
    this.#events = events;
  }

  static new(): PendingAccount {
    const id: PendingAccountId = idGenerator.encodeWithBase32<PendingAccount>();

    const createdEvent = accountEventFactory.created({
      // Note: actorはAccountIdでないといけないが，自己登録した場合は仮アカウントのidを入れたいのでunknownを通してキャストする
      actor: id as unknown as AccountId,
      target: id,
      eventName: "account.created",
      changes: { before: undefined, after: undefined },
    });

    return new PendingAccount({ id }, [createdEvent]);
  }

  static reconstruct(args: PendingAccountConstructorArgs): PendingAccount {
    return new PendingAccount(args);
  }

  activate(accountName: string): Result.Result<Error, Account> {
    const parsedRes = v.safeParse(accountNameSchema, accountName);
    if (!parsedRes.success) {
      return Result.err(
        new Error("Invalid account name", {
          cause: { issues: parsedRes.issues },
        }),
      );
    }

    const accountId = idGenerator.encodeWithBase32<Account>();

    const activatedEvent = accountEventFactory.activated({
      actor: accountId,
      target: accountId,
      eventName: "account.activated",
      changes: { before: undefined, after: undefined },
    });

    const events = [...this.#events, activatedEvent];
    const account = Account.reconstruct(
      {
        id: accountId,
        accountName: accountName,
        nickname: Option.none(),
        avatarId: Option.none(),
        bio: "",
      },
      events,
    );

    return Result.ok(account);
  }

  pullEvents(): AccountEvent[] {
    return this.#events.splice(0);
  }

  getId(): PendingAccountId {
    return this.#id;
  }
}
