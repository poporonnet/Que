import { Result } from "@mikuroxina/mini-fn";
import type { Account } from "#/account/model/account.js";
import type { InactiveAccount } from "#/account/model/inactiveAccount.js";
import type {
  AccountRepository,
  InactiveAccountRepository,
} from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchAccountsService {
  readonly #accountRepository: AccountRepository;
  readonly #inactiveAccountRepository: InactiveAccountRepository;

  constructor(
    accountRepository: AccountRepository,
    inactiveAccountRepository: InactiveAccountRepository,
  ) {
    this.#accountRepository = accountRepository;
    this.#inactiveAccountRepository = inactiveAccountRepository;
  }

  async handle(): PromiseResult<
    Error,
    { active: Account[]; inactive: InactiveAccount[] }
  > {
    const active = await this.#accountRepository.findAll();
    if (Result.isErr(active)) return Result.err(Result.unwrapErr(active));

    const inactive = await this.#inactiveAccountRepository.findAll();
    if (Result.isErr(inactive)) return Result.err(Result.unwrapErr(inactive));

    return Result.ok({
      active: Result.unwrap(active),
      inactive: Result.unwrap(inactive),
    });
  }
}
