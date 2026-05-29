import { Result } from "@mikuroxina/mini-fn";
import type { AccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class EnsureAccountNameUniqueDomainService {
  readonly #accountRepository: AccountRepository;

  constructor(accountRepository: AccountRepository) {
    this.#accountRepository = accountRepository;
  }

  async handle(accountName: string): PromiseResult<Error, void> {
    if (
      Result.isOk(await this.#accountRepository.findByUsername(accountName))
    ) {
      return Result.err(new Error("Account name already taken"));
    }
    return Result.ok(undefined);
  }
}
