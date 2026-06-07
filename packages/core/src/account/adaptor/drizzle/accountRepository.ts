import { Option, Result } from "@mikuroxina/mini-fn";
import { and, eq, isNull } from "drizzle-orm";
import {
  Account,
  type AccountId,
  type AvatarId,
} from "#/account/model/account.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import type { DrizzleClient } from "#/adaptor/drizzle.js";
import { account as accountTable } from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DrizzleAccountRepository implements AccountRepository {
  #db: DrizzleClient;
  constructor(db: DrizzleClient) {
    this.#db = db;
  }

  #deserialize(row: {
    id: AccountId;
    authUserId: string | null;
    name: string;
    nickname: string | null;
    avatarId: string | null;
    bio: string;
  }): Account | null {
    if (!row.authUserId) return null;
    return Account.reconstruct({
      id: row.id,
      authId: row.authUserId,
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

  async save(account: Account): PromiseResult<Error, Account> {
    const nickname = Option.unwrapOr<string | null>(null)(
      account.getNickname(),
    );
    const avatarId = Option.unwrapOr<string | null>(null)(
      account.getAvatarId(),
    );

    try {
      await this.#db
        .insert(accountTable)
        .values({
          id: account.getId(),
          authUserId: account.getAuthId(),
          name: account.getUsername(),
          nickname,
          avatarId,
          bio: account.getBio(),
          deactivatedAt: null,
        })
        .onConflictDoUpdate({
          target: accountTable.id,
          set: {
            authUserId: account.getAuthId(),
            name: account.getUsername(),
            nickname,
            avatarId,
            bio: account.getBio(),
            deactivatedAt: null,
          },
        });
      return Result.ok(account);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findById(id: AccountId): PromiseResult<Error, Account> {
    try {
      const row = await this.#db.query.account.findFirst({
        where: and(eq(accountTable.id, id), isNull(accountTable.deactivatedAt)),
      });

      if (!row) return Result.err(new Error("Account not found"));

      const account = this.#deserialize({ ...row, id: row.id as AccountId });
      if (!account) return Result.err(new Error("Account has no authId"));

      return Result.ok(account);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findAll(): PromiseResult<Error, Account[]> {
    try {
      const rows = await this.#db.query.account.findMany({
        where: isNull(accountTable.deactivatedAt),
      });

      return Result.ok(
        rows.flatMap((row) => {
          const account = this.#deserialize({
            ...row,
            id: row.id as AccountId,
          });
          return account ? [account] : [];
        }),
      );
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findByName(name: string): PromiseResult<Error, Account> {
    try {
      const row = await this.#db.query.account.findFirst({
        where: and(
          eq(accountTable.name, name),
          isNull(accountTable.deactivatedAt),
        ),
      });

      if (!row) return Result.err(new Error("Account not found"));

      const account = this.#deserialize({ ...row, id: row.id as AccountId });
      if (!account) return Result.err(new Error("Account has no authId"));

      return Result.ok(account);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async delete(id: AccountId): PromiseResult<Error, void> {
    try {
      await this.#db
        .delete(accountTable)
        .where(
          and(eq(accountTable.id, id), isNull(accountTable.deactivatedAt)),
        );
      return Result.ok(undefined);
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
