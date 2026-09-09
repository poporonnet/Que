import { Result } from "@mikuroxina/mini-fn";
import type { Account, AccountId } from "#/account/model/account.js";
import type {
  InactiveAccount,
  InactiveAccountId,
} from "#/account/model/inactiveAccount.js";
import type {
  AccountRepository,
  InactiveAccountRepository,
} from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchAccountService {
  readonly #accountRepository: AccountRepository;
  readonly #inactiveAccountRepository: InactiveAccountRepository;

  constructor(
    accountRepository: AccountRepository,
    inactiveAccountRepository: InactiveAccountRepository,
  ) {
    this.#accountRepository = accountRepository;
    this.#inactiveAccountRepository = inactiveAccountRepository;
  }

  async fetchSingleAccount(args: {
    accountId: AccountId;
  }): PromiseResult<Error, Account | InactiveAccount> {
    const account = await this.#accountRepository.findById(args.accountId);
    if (Result.isOk(account)) {
      return account;
    }

    return this.#inactiveAccountRepository.findById(
      // Note: AccountIdはInactiveAccountIdのサブタイプなのでunknownを通してキャストする
      args.accountId as unknown as InactiveAccountId,
    );
  }
}
