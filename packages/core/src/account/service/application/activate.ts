import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { Account } from "#/account/model/account.js";
import type { PendingAccountId } from "#/account/model/pendingAccount.js";
import type {
  ActivateAccountRepository,
  PendingAccountRepository,
} from "#/account/model/repository/account.js";
import type { EnsureAccountNameUniqueDomainService } from "#/account/service/domain/ensureAccountNameUnique.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class ActivateAccountService {
  readonly #pendingAccountRepository: PendingAccountRepository;
  readonly #ensureAccountNameUnique: EnsureAccountNameUniqueDomainService;
  readonly #activateAccountRepository: ActivateAccountRepository;

  constructor(
    pendingAccountRepository: PendingAccountRepository,
    ensureAccountNameUniqueService: EnsureAccountNameUniqueDomainService,
    activateAccountRepository: ActivateAccountRepository,
  ) {
    this.#pendingAccountRepository = pendingAccountRepository;
    this.#ensureAccountNameUnique = ensureAccountNameUniqueService;
    this.#activateAccountRepository = activateAccountRepository;
  }

  handle(
    actorId: PendingAccountId,
    accountName: string,
  ): PromiseResult<Error, Account> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("pendingAccount", this.#pendingAccountRepository.findById(actorId))
      .runWith(() =>
        this.#ensureAccountNameUnique
          .handle(accountName)
          .then(Result.map(() => [])),
      )
      .addMWith("account", ({ pendingAccount }) =>
        Promise.resolve(pendingAccount.activate(accountName)),
      )
      .addMWith("savedAccount", ({ pendingAccount, account }) =>
        this.#activateAccountRepository.commit(account, pendingAccount),
      )
      .finish(({ savedAccount }) => savedAccount);
  }
}
