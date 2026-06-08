import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { PendingAccount } from "#/account/model/pendingAccount.js";
import type { PendingAccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class RegisterAccountService {
  readonly #idGenerator: SnowflakeIdGenerator;
  readonly #pendingAccountRepository: PendingAccountRepository;

  constructor(
    idGenerator: SnowflakeIdGenerator,
    pendingAccountRepository: PendingAccountRepository,
  ) {
    this.#idGenerator = idGenerator;
    this.#pendingAccountRepository = pendingAccountRepository;
  }

  async handle(authId: string): PromiseResult<Error, PendingAccount> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addWith("id", () => this.#idGenerator.encodeWithBase32<PendingAccount>())
      .addWith("pending", ({ id }) => PendingAccount.new(id, authId))
      .addMWith("savedPending", ({ pending }) =>
        this.#pendingAccountRepository.save(pending),
      )
      .finish(({ savedPending }) => savedPending);
  }
}
