import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it } from "vitest";
import type { Account } from "#/account/model/account.js";
import { ChannelAuthorizer } from "./authorize.js";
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

    const okResult = ChannelAuthorizer.authorize(authorId, {
      type: "message",
      action: "edit",
      message,
    });
    expect(Result.isOk(okResult)).toBe(true);

    const errResult = ChannelAuthorizer.authorize(otherId, {
      type: "message",
      action: "edit",
      message,
    });
    expect(Result.isErr(errResult)).toBe(true);
  });

  it("resource.typeがchannelならChannelPolicyの判定に振り分ける", () => {
    const channel = createChannel();

    const result = ChannelAuthorizer.authorize(otherId, {
      type: "channel",
      action: "updateName",
      channel,
    });
    expect(Result.isOk(result)).toBe(true);
  });
});
