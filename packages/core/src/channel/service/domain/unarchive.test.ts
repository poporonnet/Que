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
import { Channel, type ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { UnarchiveChannelDomainService } from "./unarchive.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const actorId = idGenerator.encodeWithBase32<Account>();

const createChannel = (
  parentChannelId: Option.Option<ChannelId> = Option.none(),
  isArchived = true,
) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId,
    isArchived,
  });

describe("UnarchiveChannelDomainService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));
  });

  it("チャンネルのアーカイブを解除できる", async () => {
    const channel = createChannel();
    const service = new UnarchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));

    const result = await service.handle(channel, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(false);
    expect(Result.unwrap(result)).toEqual([channel]);
  });

  it("子孫チャンネルもすべてアーカイブ解除される", async () => {
    const channel = createChannel();
    const child = createChannel(Option.some(channel.getId()));
    const grandChild = createChannel(Option.some(child.getId()));
    const service = new UnarchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(
      Result.ok([child, grandChild]),
    );

    const result = await service.handle(channel, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(false);
    expect(child.isArchived()).toBe(false);
    expect(grandChild.isArchived()).toBe(false);
    expect(Result.unwrap(result)).toEqual([channel, child, grandChild]);
  });

  it("すでにアーカイブ解除済みのチャンネルは変化しない", async () => {
    const channel = createChannel(Option.none(), false);
    const service = new UnarchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));

    const result = await service.handle(channel, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(false);
  });

  it("祖先がアーカイブ済みの場合は解除せずエラーになる", async () => {
    const parent = createChannel(Option.none(), true);
    const channel = createChannel(Option.some(parent.getId()));
    const service = new UnarchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok([parent]),
    );

    const result = await service.handle(channel, actorId);

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Ancestor channel is archived",
    );
    expect(channel.isArchived()).toBe(true);
    expect(mockedChannelRepository.find).not.toHaveBeenCalled();
  });

  it("find がエラーを返した場合はエラーになる", async () => {
    const channel = createChannel();
    const service = new UnarchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(
      Result.err(new Error("repository error")),
    );

    const result = await service.handle(channel, actorId);

    expect(Result.isErr(result)).toBe(true);
  });
});
