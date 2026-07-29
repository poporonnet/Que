import { Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { MessageAction } from "./authorize.js";
import type { Message } from "./message.js";

const authorize = (
  actor: AccountId,
  action: MessageAction,
  message: Message,
): Result.Result<Error, void> => {
  // Note: Actionがeditかdeleteの2種類しかないので、いったん場合分けをせずまとめる
  const isOwner = message.getAuthorId() === actor;
  if (isOwner || isAdmin(actor)) {
    return Result.ok(undefined);
  }
  return Result.err(
    new Error(`Not authorized to ${action} this message`, {
      cause: {
        actor,
        action,
        resource: "message",
        messageId: message.getId(),
      },
    }),
  );
};

// ToDo: 管理者アカウントの概念がないので常にfalseを返す
const isAdmin = (_actor: AccountId): boolean => {
  return false;
};

export const MessagePolicy = {
  authorize,
};
