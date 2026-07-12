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

export type MessageResource = { type: "message"; message: Message };
export type ChannelResource = { type: "channel"; channel: Channel };
export type Resource = MessageResource | ChannelResource;

type ActionOf<R extends Resource> = R extends MessageResource
  ? MessageAction
  : ChannelAction;

const authorize = <R extends Resource>(
  actor: AccountId,
  action: ActionOf<R>,
  resource: R,
): Result.Result<Error, void> => {
  switch (resource.type) {
    case "message":
      return MessagePolicy.authorize(
        actor,
        action as MessageAction,
        resource.message,
      );
    case "channel":
      return ChannelPolicy.authorize(
        actor,
        action as ChannelAction,
        resource.channel,
      );
    default:
      return resource satisfies never;
  }
};

export const ChannelModuleAuthorizer = {
  authorize,
};
