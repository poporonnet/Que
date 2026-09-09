import { Option, Result } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import * as v from "valibot";
import type { AccountEvent } from "./event/accountEvents.js";
import { accountEventFactory } from "./event/accountEvents.js";
import { InactiveAccount, type InactiveAccountId } from "./inactiveAccount.js";

export type AccountId = ID<Account>;
export type AvatarId = ID<"Avatar">;

export const accountNameSchema = v.pipe(
  v.string(),
  v.regex(/^[A-Za-z0-9_]+$/),
  v.minLength(3),
  v.maxLength(32),
);

export const nicknameSchema = v.pipe(
  v.string(),
  v.regex(/^[\p{L}\p{N}\p{P}\p{S}\p{Zs}]+$/u),
  v.minLength(1),
  v.maxLength(32),
);

export const bioSchema = v.pipe(
  v.string(),
  v.transform((s) => s.trim()),
  v.maxLength(256),
);

export interface AccountConstructorArgs {
  id: AccountId;
  authId: string;
  accountName: string;
  nickname: Option.Option<string>;
  avatarId: Option.Option<AvatarId>;
  bio: string;
}

export class Account {
  #events: AccountEvent[];

  readonly #id: AccountId;
  readonly #authId: string;
  #accountName: string;
  #nickname: Option.Option<string>;
  #avatarId: Option.Option<AvatarId>;
  #bio: string;

  private constructor(
    args: AccountConstructorArgs,
    events: AccountEvent[] = [],
  ) {
    this.#id = args.id;
    this.#authId = args.authId;
    this.#accountName = args.accountName;
    this.#nickname = args.nickname;
    this.#avatarId = args.avatarId;
    this.#bio = args.bio;
    this.#events = events;
  }

  static reconstruct(
    args: AccountConstructorArgs,
    events: AccountEvent[] = [],
  ): Account {
    return new Account(args, events);
  }

  setAvatar(
    actor: AccountId,
    avatarId: AvatarId,
  ): Result.Result<Error, void> {
    if (actor !== this.#id) {
      return Result.err(new Error("Unauthorized actor"));
    }

    const oldAvatarId = this.#avatarId;
    this.#avatarId = Option.some(avatarId);

    if (Option.isNone(oldAvatarId)) {
      const event = accountEventFactory.avatarSet({
        actor,
        target: this.#id,
        eventName: "account.avatar.set",
        changes: {
          before: Option.none(),
          after: Option.some(avatarId),
        },
      });
      this.#events.push(event);
    } else {
      const oldAvatarIdStr = Option.unwrap(oldAvatarId);
      const event = accountEventFactory.avatarChanged({
        actor,
        target: this.#id,
        eventName: "account.avatar.changed",
        changes: {
          before: oldAvatarIdStr,
          after: avatarId,
        },
      });
      this.#events.push(event);
    }
    return Result.ok(undefined);
  }

  unsetAvatar(actor: AccountId): Result.Result<Error, void> {
    if (actor !== this.#id) {
      return Result.err(new Error("Unauthorized actor"));
    }

    const oldAvatarId = this.#avatarId;
    this.#avatarId = Option.none();

    const event = accountEventFactory.avatarUnset({
      actor,
      target: this.#id,
      eventName: "account.avatar.unset",
      changes: {
        before: oldAvatarId,
        after: Option.none(),
      },
    });
    this.#events.push(event);
    return Result.ok(undefined);
  }

  changeProfileBio(actor: AccountId, bio: string): Result.Result<Error, void> {
    if (actor !== this.#id) {
      return Result.err(new Error("Unauthorized actor"));
    }

    const parsedRes = v.safeParse(bioSchema, bio);
    if (!parsedRes.success) {
      return Result.err(
        new Error(`Invalid bio`, { cause: { issues: parsedRes.issues } }),
      );
    }

    const oldBio = this.#bio;
    this.#bio = bio;

    const event = accountEventFactory.profileBioChanged({
      actor,
      target: this.#id,
      eventName: "account.profile.bio.changed",
      changes: {
        before: oldBio,
        after: bio,
      },
    });
    this.#events.push(event);
    return Result.ok(undefined);
  }

  changeNickname(
    actor: AccountId,
    nickname: string,
  ): Result.Result<Error, void> {
    if (actor !== this.#id) {
      return Result.err(new Error("Unauthorized actor"));
    }

    const parsedRes = v.safeParse(nicknameSchema, nickname);
    if (!parsedRes.success) {
      return Result.err(
        new Error(`Invalid nickname`, { cause: { issues: parsedRes.issues } }),
      );
    }

    const oldNickname = this.#nickname;
    this.#nickname = Option.some(nickname);

    const event = accountEventFactory.nicknameChanged({
      actor,
      target: this.#id,
      eventName: "account.nickname.changed",
      changes: {
        before: oldNickname,
        after: this.#nickname,
      },
    });
    this.#events.push(event);
    return Result.ok(undefined);
  }

  deactivate(actor: AccountId): Result.Result<Error, InactiveAccount> {
    if (actor !== this.#id) {
      return Result.err(new Error("Unauthorized actor"));
    }

    const event = accountEventFactory.deactivated({
      actor,
      target: this.#id,
      eventName: "account.deactivated",
      changes: {
        before: undefined,
        after: undefined,
      },
    });
    this.#events.push(event);

    return Result.ok(
      InactiveAccount.new({
        // Note: AccountIdはInactiveAccountIdのサブタイプなのでunknownを通してキャストする
        id: this.#id as unknown as InactiveAccountId,
        authId: this.#authId,
        accountName: this.#accountName,
        nickname: this.#nickname,
        avatarId: this.#avatarId,
        bio: this.#bio,
      }),
    );
  }

  pullEvents(): AccountEvent[] {
    return this.#events.splice(0);
  }

  getId(): AccountId {
    return this.#id;
  }

  getAuthId(): string {
    return this.#authId;
  }

  getUsername(): string {
    return this.#accountName;
  }

  getNickname(): Option.Option<string> {
    return this.#nickname;
  }

  getAvatarId(): Option.Option<AvatarId> {
    return this.#avatarId;
  }

  getBio(): string {
    return this.#bio;
  }
}
