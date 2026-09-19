import type { Account, AccountId } from "#/account/model/account.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchActiveAccountService {
  readonly #accountRepository: AccountRepository;

  constructor(accountRepository: AccountRepository) {
    this.#accountRepository = accountRepository;
  }

  fetchActiveAccount(args: {
    accountId: AccountId;
  }): PromiseResult<Error, Account> {
    return this.#accountRepository.findById(args.accountId);
  }
}
