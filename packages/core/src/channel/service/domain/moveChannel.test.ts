import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedObject,
  vi,
} from "vitest";
import type { Account } from "#/account/model/account.js";
import { Channel } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { MoveChannelDomainService } from "./moveChannel.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const ACTOR = idGenerator.encodeWithBase32<Account>();

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const service = new MoveChannelDomainService(mockedChannelRepository);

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
    vi.clearAllMocks();
  });

  it("トップレベルに移動できる", async () => {
    const channel = makeChannel();

    const result = await service.handle(channel, ACTOR, Option.none());

    expect(Result.isOk(result)).toBe(true);
    expect(Option.isNone(channel.getParentChannelId())).toBe(true);
    expect(mockedChannelRepository.findAncestorsById).not.toHaveBeenCalled();
  });

  it("別の親チャンネルに移動できる", async () => {
    const channel = makeChannel();
    const newParentId = idGenerator.encodeWithBase32<Channel>();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParentId),
    );

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getParentChannelId()).toEqual(Option.some(newParentId));
  });

  it("移動後に positionChanged イベントが発行される", async () => {
    const channel = makeChannel();
    channel.pullEvents();
    const newParentId = idGenerator.encodeWithBase32<Channel>();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));

    await service.handle(channel, ACTOR, Option.some(newParentId));

    const events = channel.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.position.changed");
  });

  it("深さが最大(5)を超える場合はエラーになる", async () => {
    const channel = makeChannel();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(makeAncestors(5)),
    );
    const newParentId = idGenerator.encodeWithBase32<Channel>();

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParentId),
    );

    expect(Result.isErr(result)).toBe(true);
  });

  it("深さが最大(5)ちょうどの場合は移動できる", async () => {
    const channel = makeChannel();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(makeAncestors(4)),
    );
    const newParentId = idGenerator.encodeWithBase32<Channel>();

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParentId),
    );

    expect(Result.isOk(result)).toBe(true);
  });

  it("findAncestorsById がエラーを返した場合はエラーになる", async () => {
    const channel = makeChannel();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.err(new Error("repository error")),
    );
    const newParentId = idGenerator.encodeWithBase32<Channel>();

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParentId),
    );

    expect(Result.isErr(result)).toBe(true);
  });
});
