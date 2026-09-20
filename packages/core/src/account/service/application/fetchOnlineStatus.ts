import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
import type { Account } from "#/account/model/account.js";
import { OnlineStatus } from "#/account/model/onlineStatus.js";
import type {
  AccountRepository,
  OnlineStatusRepository,
} from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchAccountOnlineStatusService {
  readonly #accountRepository: AccountRepository;
  readonly #onlineStatusRepository: OnlineStatusRepository;

  constructor(
    accountRepository: AccountRepository,
    onlineStatusRepository: OnlineStatusRepository,
  ) {
    this.#accountRepository = accountRepository;
    this.#onlineStatusRepository = onlineStatusRepository;
  }

  handle(): PromiseResult<Error, OnlineStatus[]> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("accounts", this.#accountRepository.findAll())
      .addMWith("statuses", () => this.#onlineStatusRepository.findAll())
      .finish(({ accounts, statuses }) =>
        this.#resolveStatuses(accounts, statuses),
      );
  }

  #resolveStatuses(
    accounts: Account[],
    statuses: OnlineStatus[],
  ): OnlineStatus[] {
    const statusByAccountId = new Map(
      statuses.map((status) => [status.getAccountId(), status]),
    );

    return accounts.map((account) => {
      const status = statusByAccountId.get(account.getId());
      if (status !== undefined) {
        return status;
      }

      return OnlineStatus.reconstruct({
        accountId: account.getId(),
        status: "offline",
        lastOperatedAt: Option.none(),
      });
    });
  }
}
