import { Option, Result } from "@mikuroxina/mini-fn";
import { eq } from "drizzle-orm";
import type { Account } from "#/account/model/account.js";
import type { PendingAccount } from "#/account/model/pendingAccount.js";
import type { ActivateAccountRepository } from "#/account/model/repository/account.js";
import type { DrizzleClient } from "#/adaptor/drizzle.js";
import {
  account as accountTable,
  pendingAccount as pendingAccountTable,
} from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DrizzleActivateAccountRepository
  implements ActivateAccountRepository
{
  #db: DrizzleClient;
  constructor(db: DrizzleClient) {
    this.#db = db;
  }

  async commit(
    account: Account,
    pendingAccount: PendingAccount,
  ): PromiseResult<Error, Account> {
    const nickname = Option.unwrapOr<string | null>(null)(
      account.getNickname(),
    );
    const avatarId = Option.unwrapOr<string | null>(null)(
      account.getAvatarId(),
    );

    try {
      await this.#db.transaction(async (tx) => {
        const deleted = await tx
          .delete(pendingAccountTable)
          .where(eq(pendingAccountTable.id, pendingAccount.getId()))
          .returning({ id: pendingAccountTable.id });
        if (deleted.length === 0) {
          throw new Error("PendingAccount not found");
        }
        if (deleted.length !== 1) {
          throw new Error(
            `Failed to delete pending account: expected 1 row, deleted ${deleted.length}`,
          );
        }

        await tx.insert(accountTable).values({
          id: account.getId(),
          authUserId: account.getAuthId(),
          name: account.getUsername(),
          nickname,
          avatarId,
          bio: account.getBio(),
          deactivatedAt: null,
        });
      });
      return Result.ok(account);
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
