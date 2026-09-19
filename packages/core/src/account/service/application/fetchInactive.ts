import type {
  InactiveAccount,
  InactiveAccountId,
} from "#/account/model/inactiveAccount.js";
import type { InactiveAccountRepository } from "#/account/model/repository/account.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchInactiveAccountService {
  readonly #inactiveAccountRepository: InactiveAccountRepository;

  constructor(inactiveAccountRepository: InactiveAccountRepository) {
    this.#inactiveAccountRepository = inactiveAccountRepository;
  }

  fetchSingleInactiveAccount(args: {
    inactiveAccountId: InactiveAccountId;
  }): PromiseResult<Error, InactiveAccount> {
    return this.#inactiveAccountRepository.findById(args.inactiveAccountId);
  }
}
