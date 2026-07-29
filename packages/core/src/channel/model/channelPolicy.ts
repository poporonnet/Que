import { Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { ChannelAction } from "./authorize.js";
import type { Channel } from "./channel.js";

/*
Note: チャンネル周りの操作は現状全員に許可されているが、後に何か制約を設ける時に絞れるようにするためにインタフェースだけ定義しておく
*/
const authorize = (
  _actor: AccountId,
  _action: ChannelAction,
  _channel: Channel,
): Result.Result<Error, void> => {
  return Result.ok(undefined);
};

export const ChannelPolicy = {
  authorize,
};
