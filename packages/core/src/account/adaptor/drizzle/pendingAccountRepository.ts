import { Result } from "@mikuroxina/mini-fn";
import { eq } from "drizzle-orm";
import {
  PendingAccount,
  type PendingAccountId,
} from "#/account/model/pendingAccount.js";
import type { PendingAccountRepository } from "#/account/model/repository/account.js";
import { type DrizzleClient, drizzleClient } from "#/adaptor/drizzle.js";
import { pendingAccount as pendingAccountTable } from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DrizzlePendingAccountRepository
  implements PendingAccountRepository
{
  #db: DrizzleClient;
  constructor() {
    this.#db = drizzleClient;
  }

  async save(
    pendingAccount: PendingAccount,
  ): PromiseResult<Error, PendingAccount> {
    try {
      await this.#db
        .insert(pendingAccountTable)
        .values({ id: pendingAccount.getId() })
        .onConflictDoUpdate({
          target: pendingAccountTable.id,
          set: { id: pendingAccount.getId() },
        });
      return Result.ok(pendingAccount);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findById(id: PendingAccountId): PromiseResult<Error, PendingAccount> {
    try {
      const rows = await this.#db
        .select()
        .from(pendingAccountTable)
        .where(eq(pendingAccountTable.id, id));

      const row = rows.at(0);
      if (!row) return Result.err(new Error("PendingAccount not found"));

      return Result.ok(PendingAccount.reconstruct({ id: row.id }));
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findAll(): PromiseResult<Error, PendingAccount[]> {
    try {
      const rows = await this.#db.select().from(pendingAccountTable);
      return Result.ok(
        rows.map((row) => PendingAccount.reconstruct({ id: row.id })),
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
