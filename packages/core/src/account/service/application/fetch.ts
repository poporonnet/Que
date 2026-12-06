import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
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

  async fetchAccounts(): PromiseResult<Error, (Account | InactiveAccount)[]> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("accounts", this.#accountRepository.findAll())
      .addMWith("inactiveAccounts", () =>
        this.#inactiveAccountRepository.findAll(),
      )
      .finish(({ accounts, inactiveAccounts }) => [
        ...accounts,
        ...inactiveAccounts,
      ]);
  }

  async fetchAccount(args: {
    accountId: AccountId;
  }): PromiseResult<Error, Account | InactiveAccount> {
    const activeResult = await this.#accountRepository.findById(args.accountId);
    if (Result.isOk(activeResult)) {
      return activeResult;
    }

    const inactiveResult = await this.#inactiveAccountRepository.findById(
      args.accountId as unknown as InactiveAccountId,
    );
    if (Result.isOk(inactiveResult)) {
      return inactiveResult;
    }

    return Result.err(new Error("Account not found"));
  }
}
