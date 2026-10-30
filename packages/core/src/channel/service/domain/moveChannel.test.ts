import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { beforeEach, describe, expect, it } from "vitest";
import type { Account } from "#/account/model/account.js";
import { Channel } from "#/channel/model/channel.js";
import { MoveChannelDomainService } from "./moveChannel.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const ACTOR = idGenerator.encodeWithBase32<Account>();

const service = new MoveChannelDomainService();
let ancestors: Channel[];
let descendants: Channel[];

function makeChannel(): Channel {
  return Result.unwrap(
    Channel.new({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "general",
      topic: "",
      actor: ACTOR,
      parentChannelId: Option.none(),
      ancestors: [],
    }),
  );
}

function makeAncestors(count: number): Channel[] {
  return Array.from({ length: count }, () =>
    Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "ancestor",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: false,
    }),
  );
}

describe("MoveChannelDomainService", () => {
  beforeEach(() => {
    ancestors = [];
    descendants = [];
  });

  it("トップレベルに移動できる", async () => {
    const channel = makeChannel();

    const result = await service.handle(
      channel,
      ACTOR,
      Option.none(),
      ancestors,
      descendants,
    );

    expect(Result.isOk(result)).toBe(true);
    expect(Option.isNone(channel.getParentChannelId())).toBe(true);
  });

  it("別の親チャンネルに移動できる", async () => {
    const channel = makeChannel();
    const newParent = makeChannel();
    ancestors = [];

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent),
      ancestors,
      descendants,
    );

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getParentChannelId()).toEqual(
      Option.some(newParent.getId()),
    );
  });

  it("移動後に positionChanged イベントが発行される", async () => {
    const channel = makeChannel();
    channel.pullEvents();
    const newParent = makeChannel();
    ancestors = [];

    await service.handle(
      channel,
      ACTOR,
      Option.some(newParent),
      ancestors,
      descendants,
    );

    const events = channel.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.position.changed");
  });

  it("移動先の親チャンネルがアーカイブ済みの場合はエラーになる", async () => {
    const channel = makeChannel();
    const archivedParent = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "archived",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: true,
    });

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(archivedParent),
      ancestors,
      descendants,
    );

    expect(Result.isErr(result)).toBe(true);
  });

  it("深さが最大(5)を超える場合はエラーになる", async () => {
    const channel = makeChannel();
    const newParent = makeChannel();
    ancestors = makeAncestors(4);

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent),
      ancestors,
      descendants,
    );

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Channel depth exceeds maximum",
    );
  });

  it("深さが最大(5)ちょうどの場合は移動できる", async () => {
    const channel = makeChannel();
    const newParent = makeChannel();
    ancestors = makeAncestors(3);

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent),
      ancestors,
      descendants,
    );

    expect(Result.isOk(result)).toBe(true);
  });

  it("子孫を含めると深さが最大(5)を超える場合はエラーになる", async () => {
    const channel = makeChannel();
    const child = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(channel.getId()),
      isArchived: false,
    });
    const newParent = makeChannel();
    ancestors = makeAncestors(3);
    descendants = [child];

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent),
      ancestors,
      descendants,
    );

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Channel depth exceeds maximum",
    );
  });

  it("子孫を含めて深さが最大(5)ちょうどの場合は移動できる", async () => {
    const channel = makeChannel();
    const child = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(channel.getId()),
      isArchived: false,
    });
    const newParent = makeChannel();
    ancestors = makeAncestors(2);
    descendants = [child];

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent),
      ancestors,
      descendants,
    );

    expect(Result.isOk(result)).toBe(true);
  });

  it("自分自身を親に指定するとエラーになる", async () => {
    const channel = makeChannel();

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(channel),
      ancestors,
      descendants,
    );

    expect(Result.isErr(result)).toBe(true);
  });

  it("自分を祖先に持つチャンネル(子孫)を親に指定するとエラーになる", async () => {
    const channel = makeChannel();
    const descendant = makeChannel();
    ancestors = [channel];

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(descendant),
      ancestors,
      descendants,
    );

    expect(Result.isErr(result)).toBe(true);
  });
});
