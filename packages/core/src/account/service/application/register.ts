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

  async handle(): PromiseResult<Error, PendingAccount> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "id",
        Promise.resolve(
          Result.ok(this.#idGenerator.encodeWithBase32<PendingAccount>()),
        ),
      )
      .addMWith("pending", ({ id }) =>
        Promise.resolve(Result.ok(PendingAccount.new(id))),
      )
      .addMWith("savedPending", ({ pending }) =>
        this.#pendingAccountRepository.save(pending),
      )
      .finish(({ savedPending }) => savedPending);
  }
}
