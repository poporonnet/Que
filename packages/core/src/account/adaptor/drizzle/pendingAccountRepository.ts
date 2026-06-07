import { Result } from "@mikuroxina/mini-fn";
import { eq } from "drizzle-orm";
import {
  PendingAccount,
  type PendingAccountId,
} from "#/account/model/pendingAccount.js";
import type { PendingAccountRepository } from "#/account/model/repository/account.js";
import type { DrizzleClient } from "#/adaptor/drizzle.js";
import { pendingAccount as pendingAccountTable } from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DrizzlePendingAccountRepository
  implements PendingAccountRepository
{
  #db: DrizzleClient;
  constructor(db: DrizzleClient) {
    this.#db = db;
  }

  async save(
    pendingAccount: PendingAccount,
  ): PromiseResult<Error, PendingAccount> {
    try {
      await this.#db
        .insert(pendingAccountTable)
        .values({
          id: pendingAccount.getId(),
          authUserId: pendingAccount.getAuthId(),
        })
        .onConflictDoUpdate({
          target: pendingAccountTable.id,
          set: {
            authUserId: pendingAccount.getAuthId(),
          },
        });
      return Result.ok(pendingAccount);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findById(id: PendingAccountId): PromiseResult<Error, PendingAccount> {
    try {
      const row = await this.#db.query.pendingAccount.findFirst({
        where: eq(pendingAccountTable.id, id),
      });

      if (!row) return Result.err(new Error("PendingAccount not found"));
      if (!row.authUserId)
        return Result.err(new Error("PendingAccount has no authId"));

      return Result.ok(
        PendingAccount.reconstruct({ id: row.id, authId: row.authUserId }),
      );
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findAll(): PromiseResult<Error, PendingAccount[]> {
    try {
      const rows = await this.#db.query.pendingAccount.findMany();
      return Result.ok(
        rows.flatMap((row) => {
          if (!row.authUserId) return [];
          return [
            PendingAccount.reconstruct({ id: row.id, authId: row.authUserId }),
          ];
        }),
      );
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async delete(id: PendingAccountId): PromiseResult<Error, void> {
    try {
      await this.#db
        .delete(pendingAccountTable)
        .where(eq(pendingAccountTable.id, id));
      return Result.ok(undefined);
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
