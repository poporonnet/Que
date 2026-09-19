import { Option, Result } from "@mikuroxina/mini-fn";
import type { GetAccountResponse } from "#/account/adaptor/validator/account.js";
import type { Account, AccountId } from "#/account/model/account.js";
import type {
  InactiveAccount,
  InactiveAccountId,
} from "#/account/model/inactiveAccount.js";
import type { FetchActiveAccountService } from "#/account/service/application/fetchActive.js";
import type { FetchInactiveAccountService } from "#/account/service/application/fetchInactive.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchAccountController {
  readonly #fetchActiveAccountService: FetchActiveAccountService;
  readonly #fetchInactiveAccountService: FetchInactiveAccountService;

  constructor(
    fetchActiveAccountService: FetchActiveAccountService,
    fetchInactiveAccountService: FetchInactiveAccountService,
  ) {
    this.#fetchActiveAccountService = fetchActiveAccountService;
    this.#fetchInactiveAccountService = fetchInactiveAccountService;
  }

  async handle(args: {
    accountId: AccountId;
  }): PromiseResult<Error, GetAccountResponse> {
    const activeResult =
      await this.#fetchActiveAccountService.fetchActiveAccount({
        accountId: args.accountId,
      });
    if (Result.isOk(activeResult)) {
      return Result.ok(this.#toResponse(Result.unwrap(activeResult), true));
    }

    const inactiveResult =
      await this.#fetchInactiveAccountService.fetchSingleInactiveAccount({
        // Note: AccountIdはInactiveAccountIdのサブタイプなのでunknownを通してキャストする
        inactiveAccountId: args.accountId as unknown as InactiveAccountId,
      });
    if (Result.isOk(inactiveResult)) {
      return Result.ok(this.#toResponse(Result.unwrap(inactiveResult), false));
    }

    return Result.err(new Error("Account not found"));
  }

  #toResponse(
    account: Account | InactiveAccount,
    active: boolean,
  ): GetAccountResponse {
    return {
      id: account.getId(),
      name: account.getUsername(),
      nickname: Option.unwrapOr(account.getUsername())(account.getNickname()),
      bio: account.getBio(),
      active,
    };
  }
}
