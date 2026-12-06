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
import { ArchiveChannelDomainService } from "./archive.js";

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
  parentChannelId: Parameters<
    typeof Channel.reconstruct
  >[0]["parentChannelId"] = Option.none(),
) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId,
    isArchived: false,
  });

describe("ArchiveChannelDomainService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("チャンネルをアーカイブできる", async () => {
    const channel = createChannel();
    const service = new ArchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));

    const result = await service.handle(channel, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(true);
    expect(Result.unwrap(result)).toEqual([channel]);
  });

  it("子孫チャンネルもすべてアーカイブされる", async () => {
    const channel = createChannel();
    const child = createChannel(Option.some(channel.getId()));
    const grandChild = createChannel(Option.some(child.getId()));
    const service = new ArchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(
      Result.ok([child, grandChild]),
    );

    const result = await service.handle(channel, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(true);
    expect(child.isArchived()).toBe(true);
    expect(grandChild.isArchived()).toBe(true);
    expect(Result.unwrap(result)).toEqual([channel, child, grandChild]);
  });

  it("すでにアーカイブ済みのチャンネルは変化しない", async () => {
    const channel = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "general",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: true,
    });
    const service = new ArchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));

    const result = await service.handle(channel, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(true);
  });

  it("find がエラーを返した場合はエラーになる", async () => {
    const channel = createChannel();
    const service = new ArchiveChannelDomainService(mockedChannelRepository);

    mockedChannelRepository.find.mockResolvedValue(
      Result.err(new Error("repository error")),
    );

    const result = await service.handle(channel, actorId);

    expect(Result.isErr(result)).toBe(true);
  });
});
