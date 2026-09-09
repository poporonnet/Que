import { Result } from "@mikuroxina/mini-fn";
import type { Account, AccountId } from "./account.js";

export type AccountAction =
  | "setAvatar"
  | "unsetAvatar"
  | "changeProfileBio"
  | "changeNickname"
  | "deactivate";

const authorize = (
  actor: AccountId,
  action: AccountAction,
  account: Account,
): Result.Result<Error, void> => {
  // Note: 現状どの action も本人のみ許可なので、いったん場合分けをせずまとめる
  const isOwner = account.getId() === actor;
  if (isOwner || isAdmin(actor)) {
    return Result.ok(undefined);
  }
  return Result.err(
    new Error(`Not authorized to ${action} this account`, {
      cause: {
        actor,
        action,
        resource: "account",
        accountId: account.getId(),
      },
    }),
  );
};

// ToDo: 管理者アカウントの概念がないので常にfalseを返す
const isAdmin = (_actor: AccountId): boolean => {
  return false;
};

export const AccountPolicy = {
  authorize,
};
