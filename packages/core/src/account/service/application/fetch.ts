import type { AccountId } from "#/account/model/account.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";
import type { Account } from "#/account/model/account.js";

export class FetchAccountService {
  readonly #accountRepository: AccountRepository;

  constructor(accountRepository: AccountRepository) {
    this.#accountRepository = accountRepository;
  }

  fetchSingleAccount(args: {
    accountId: AccountId;
  }): PromiseResult<Error, Account> {
    return this.#accountRepository.findById(args.accountId);
  }
}