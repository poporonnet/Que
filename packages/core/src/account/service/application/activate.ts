import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { Account } from "#/account/model/account.js";
import type { PendingAccountId } from "#/account/model/pendingAccount.js";
import type {
  AccountRepository,
  PendingAccountRepository,
} from "#/account/model/repository/account.js";
import type { EnsureAccountNameUniqueDomainService } from "#/account/service/domain/ensureAccountNameUnique.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class ActivateAccountService {
  readonly #accountRepository: AccountRepository;
  readonly #pendingAccountRepository: PendingAccountRepository;
  readonly #ensureAccountNameUnique: EnsureAccountNameUniqueDomainService;

  constructor(
    pendingAccountRepository: PendingAccountRepository,
    accountRepository: AccountRepository,
    ensureAccountNameUniqueService: EnsureAccountNameUniqueDomainService,
  ) {
    this.#accountRepository = accountRepository;
    this.#pendingAccountRepository = pendingAccountRepository;
    this.#ensureAccountNameUnique = ensureAccountNameUniqueService;
  }

  handle(
    actorId: PendingAccountId,
    accountName: string,
  ): PromiseResult<Error, Account> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return (
      Cat.doT(monad)
        .addM(
          "pendingAccount",
          this.#pendingAccountRepository.findById(actorId),
        )
        // Note: アカウント名はuniqueなのでチェックする
        .runWith(() =>
          this.#ensureAccountNameUnique
            .handle(accountName)
            .then(Result.map(() => [])),
        )
        .addMWith("account", ({ pendingAccount }) =>
          Promise.resolve(pendingAccount.activate(accountName)),
        )
        // Note: ここでアカウントを保存しておかないと、削除に失敗したときにアカウントが消えてしまう
        .addMWith("savedAccount", ({ account }) =>
          this.#accountRepository.save(account),
        )
        .runWith(({ pendingAccount }) =>
          this.#pendingAccountRepository
            .delete(pendingAccount.getId())
            .then(Result.map(() => [])),
        )
        .finish(({ savedAccount }) => savedAccount)
    );
  }
}
