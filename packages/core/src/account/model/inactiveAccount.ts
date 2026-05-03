import { Option } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";

export type InactiveAccountId = ID<InactiveAccount>;

export interface InactiveAccountConstructorArgs {
  id: InactiveAccountId;
  username: string;
  nickname: Option.Option<string>;
  avatarId: Option.Option<string>;
  bio: string;
}

export class InactiveAccount {
  readonly #id: InactiveAccountId;
  readonly #username: string;
  readonly #nickname: Option.Option<string>;
  readonly #avatarId: Option.Option<string>;
  readonly #bio: string;

  private constructor(args: InactiveAccountConstructorArgs) {
    this.#id = args.id;
    this.#username = args.username;
    this.#nickname = args.nickname;
    this.#avatarId = args.avatarId;
    this.#bio = args.bio;
  }

  static reconstruct(args: InactiveAccountConstructorArgs): InactiveAccount {
    return new InactiveAccount(args);
  }

  getId(): InactiveAccountId {
    return this.#id;
  }

  getUsername(): string {
    return this.#username;
  }

  getNickname(): Option.Option<string> {
    return this.#nickname;
  }

  getAvatarId(): Option.Option<string> {
    return this.#avatarId;
  }

  getBio(): string {
    return this.#bio;
  }
}
