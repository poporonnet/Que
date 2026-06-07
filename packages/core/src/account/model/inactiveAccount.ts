import type { Option } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import type { AvatarId } from "./account.js";

export type InactiveAccountId = ID<InactiveAccount>;

export interface InactiveAccountConstructorArgs {
  id: InactiveAccountId;
  authId: string;
  accountName: string;
  nickname: Option.Option<string>;
  avatarId: Option.Option<AvatarId>;
  bio: string;
}

export class InactiveAccount {
  readonly #id: InactiveAccountId;
  readonly #authId: string;
  readonly #accountName: string;
  readonly #nickname: Option.Option<string>;
  readonly #avatarId: Option.Option<AvatarId>;
  readonly #bio: string;

  private constructor(args: InactiveAccountConstructorArgs) {
    this.#id = args.id;
    this.#authId = args.authId;
    this.#accountName = args.accountName;
    this.#nickname = args.nickname;
    this.#avatarId = args.avatarId;
    this.#bio = args.bio;
  }

  static new(args: InactiveAccountConstructorArgs): InactiveAccount {
    return new InactiveAccount(args);
  }

  getId(): InactiveAccountId {
    return this.#id;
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

  getAuthId(): string {
    return this.#authId;
  }
}
