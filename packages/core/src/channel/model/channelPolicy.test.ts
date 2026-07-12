import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it } from "vitest";
import type { Account } from "#/account/model/account.js";
import { Channel } from "./channel.js";
import { ChannelPolicy } from "./channelPolicy.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const actorId = idGenerator.encodeWithBase32<Account>();
const otherId = idGenerator.encodeWithBase32<Account>();

const createChannel = () =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived: false,
  });

describe("ChannelPolicy", () => {
  it.each([
    "create",
    "updateName",
    "updateTopic",
    "archive",
    "unarchive",
    "changeParent",
  ] as const)("ログイン済みユーザーなら誰でも%sできる", (action) => {
    const channel = createChannel();
    const result = ChannelPolicy.authorize(otherId, action, channel);
    expect(Result.isOk(result)).toBe(true);
  });

  it("作成者本人でも操作できる", () => {
    const channel = createChannel();
    const result = ChannelPolicy.authorize(actorId, "updateName", channel);
    expect(Result.isOk(result)).toBe(true);
  });
});
