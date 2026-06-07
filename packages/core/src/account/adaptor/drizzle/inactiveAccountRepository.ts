import { Option, Result } from "@mikuroxina/mini-fn";
import { and, eq, isNotNull } from "drizzle-orm";
import type { AvatarId } from "#/account/model/account.js";
import {
  InactiveAccount,
  type InactiveAccountId,
} from "#/account/model/inactiveAccount.js";
import type { InactiveAccountRepository } from "#/account/model/repository/account.js";
import type { DrizzleClient } from "#/adaptor/drizzle.js";
import { account as accountTable } from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DrizzleInactiveAccountRepository
  implements InactiveAccountRepository
{
  #db: DrizzleClient;
  constructor(db: DrizzleClient) {
    this.#db = db;
  }

  #deserialize(row: {
    id: InactiveAccountId;
    name: string;
    nickname: string | null;
    avatarId: string | null;
    bio: string;
  }): InactiveAccount {
    return InactiveAccount.new({
      id: row.id,
      accountName: row.name,
      nickname:
        row.nickname !== null ? Option.some(row.nickname) : Option.none(),
      avatarId:
        row.avatarId !== null
          ? Option.some(row.avatarId as AvatarId)
          : Option.none(),
      bio: row.bio,
    });
  }

  async save(
    inactiveAccount: InactiveAccount,
  ): PromiseResult<Error, InactiveAccount> {
    const nickname = Option.isNone(inactiveAccount.getNickname())
      ? null
      : Option.unwrap(inactiveAccount.getNickname());
    const avatarId = Option.isNone(inactiveAccount.getAvatarId())
      ? null
      : Option.unwrap(inactiveAccount.getAvatarId());
    const deactivatedAt = new Date();

    try {
      await this.#db
        .insert(accountTable)
        .values({
          id: inactiveAccount.getId(),
          name: inactiveAccount.getUsername(),
          nickname,
          avatarId,
          bio: inactiveAccount.getBio(),
          deactivatedAt,
        })
        .onConflictDoUpdate({
          target: accountTable.id,
          set: {
            name: inactiveAccount.getUsername(),
            nickname,
            avatarId,
            bio: inactiveAccount.getBio(),
            deactivatedAt,
          },
        });
      return Result.ok(inactiveAccount);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findById(id: InactiveAccountId): PromiseResult<Error, InactiveAccount> {
    try {
      const rows = await this.#db
        .select()
        .from(accountTable)
        .where(
          and(eq(accountTable.id, id), isNotNull(accountTable.deactivatedAt)),
        );

      const row = rows.at(0);
      if (!row) return Result.err(new Error("InactiveAccount not found"));

      return Result.ok(
        this.#deserialize({ ...row, id: row.id as InactiveAccountId }),
      );
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findAll(): PromiseResult<Error, InactiveAccount[]> {
    try {
      const rows = await this.#db
        .select()
        .from(accountTable)
        .where(isNotNull(accountTable.deactivatedAt));

      return Result.ok(
        rows.map((row) =>
          this.#deserialize({ ...row, id: row.id as InactiveAccountId }),
        ),
      );
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async delete(id: InactiveAccountId): PromiseResult<Error, void> {
    try {
      await this.#db
        .delete(accountTable)
        .where(
          and(eq(accountTable.id, id), isNotNull(accountTable.deactivatedAt)),
        );
      return Result.ok(undefined);
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
