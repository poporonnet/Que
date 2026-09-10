import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { Account, AccountId } from "#/account/model/account.js";
import { AccountPolicy } from "#/account/model/accountPolicy.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class EditBioService {
  readonly #accountRepository: AccountRepository;

  constructor(accountRepository: AccountRepository) {
    this.#accountRepository = accountRepository;
  }

  handle(actorId: AccountId, bio: string): PromiseResult<Error, Account> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("account", this.#accountRepository.findById(actorId))
      .runWith(({ account }) =>
        monad.map(() => [])(
          Promise.resolve(
            AccountPolicy.authorize(actorId, "changeProfileBio", account),
          ),
        ),
      )
      .runWith(({ account }) =>
        Promise.resolve(account.changeProfileBio(actorId, bio)).then(
          Result.map(() => []),
        ),
      )
      .addMWith("savedAccount", ({ account }) =>
        this.#accountRepository.save(account),
      )
      .finish(({ savedAccount }) => savedAccount);
  }
}
