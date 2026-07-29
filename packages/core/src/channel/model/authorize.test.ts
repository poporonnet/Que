import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it } from "vitest";
import type { Account } from "#/account/model/account.js";
import { ChannelModuleAuthorizer } from "./authorize.js";
import { Channel } from "./channel.js";
import { Message } from "./message.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const authorId = idGenerator.encodeWithBase32<Account>();
const otherId = idGenerator.encodeWithBase32<Account>();

const createMessage = () => {
  const res = Message.new({
    id: idGenerator.encodeWithBase32<Message>(),
    text: "Hello, world!",
    channelId: idGenerator.encodeWithBase32<Channel>(),
    actor: authorId,
  });
  if (!Result.isOk(res)) throw new Error("Failed to create message");
  return Result.unwrap(res);
};

const createChannel = () =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived: false,
  });

describe("ChannelAuthorizer", () => {
  it("resource.typeがmessageならMessagePolicyの判定に振り分ける", () => {
    const message = createMessage();

    const okResult = ChannelModuleAuthorizer.authorize(authorId, "edit", {
      type: "message",
      message,
    });
    expect(Result.isOk(okResult)).toBe(true);

    const errResult = ChannelModuleAuthorizer.authorize(otherId, "edit", {
      type: "message",
      message,
    });
    expect(Result.isErr(errResult)).toBe(true);
  });

  it("resource.typeがchannelならChannelPolicyの判定に振り分ける", () => {
    const channel = createChannel();

    const result = ChannelModuleAuthorizer.authorize(otherId, "updateName", {
      type: "channel",
      channel,
    });
    expect(Result.isOk(result)).toBe(true);
  });
});
