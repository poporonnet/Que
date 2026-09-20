import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { Account, AccountId } from "#/account/model/account.js";
import { AccountPolicy } from "#/account/model/accountPolicy.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class EditNicknameService {
  readonly #accountRepository: AccountRepository;

  constructor(accountRepository: AccountRepository) {
    this.#accountRepository = accountRepository;
  }

  handle(actor: AccountId, nickname: string): PromiseResult<Error, Account> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("account", this.#accountRepository.findById(actor))
      .runWith(({ account }) =>
        monad.map(() => [])(
          Promise.resolve(
            AccountPolicy.authorize(actor, "changeNickname", account),
          ),
        ),
      )
      .runWith(({ account }) =>
        Promise.resolve(account.changeNickname(actor, nickname)).then(
          Result.map(() => []),
        ),
      )
      .addMWith("savedAccount", ({ account }) =>
        this.#accountRepository.save(account),
      )
      .finish(({ savedAccount }) => savedAccount);
  }
}
