import type { Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Channel } from "./channel.js";
import { ChannelPolicy } from "./channelPolicy.js";
import type { Message } from "./message.js";
import { MessagePolicy } from "./messagePolicy.js";

export type MessageAction = "edit" | "delete";

export type ChannelAction =
  | "create"
  | "updateName"
  | "updateTopic"
  | "archive"
  | "unarchive"
  | "changeParent";

export type Action = MessageAction | ChannelAction;

export type Resource =
  | { type: "message"; action: MessageAction; message: Message }
  | { type: "channel"; action: ChannelAction; channel: Channel };

const authorize = (
  actor: AccountId,
  resource: Resource,
): Result.Result<Error, void> => {
  switch (resource.type) {
    case "message":
      return MessagePolicy.authorize(actor, resource.action, resource.message);
    case "channel":
      return ChannelPolicy.authorize(actor, resource.action, resource.channel);
    default:
      return resource satisfies never;
  }
};

export const ChannelAuthorizer = {
  authorize,
};
