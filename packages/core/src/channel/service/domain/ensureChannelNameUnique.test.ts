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
import { Channel } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { EnsureChannelNameUniqueDomainService } from "./ensureChannelNameUnique.js";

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

const createChannel = (name: string) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name,
    topic: "",
    parentChannelId: Option.none(),
    isArchived: false,
  });

describe("EnsureChannelNameUniqueDomainService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("同じ名前のチャンネルがなければ成功する", async () => {
    const service = new EnsureChannelNameUniqueDomainService(
      mockedChannelRepository,
    );
    const channel = createChannel("times");
    mockedChannelRepository.findByName.mockResolvedValue(Result.ok([]));

    const result = await service.handle("times", channel.getId());

    expect(Result.isOk(result)).toBe(true);
  });

  it("対象チャンネル自身だけが同じ名前なら成功する", async () => {
    const service = new EnsureChannelNameUniqueDomainService(
      mockedChannelRepository,
    );
    const channel = createChannel("times");
    mockedChannelRepository.findByName.mockResolvedValue(Result.ok([channel]));

    const result = await service.handle("times", channel.getId());

    expect(Result.isOk(result)).toBe(true);
  });

  it("別のチャンネルが同じ名前を持っていればエラーを返す", async () => {
    const service = new EnsureChannelNameUniqueDomainService(
      mockedChannelRepository,
    );
    const channel = createChannel("old");
    const other = createChannel("times");
    mockedChannelRepository.findByName.mockResolvedValue(Result.ok([other]));

    const result = await service.handle("times", channel.getId());

    expect(Result.isErr(result)).toBe(true);
    if (Result.isErr(result)) {
      expect(Result.unwrapErr(result).message).toBe(
        "Channel name is duplicated",
      );
    }
  });

  it("対象自身に加えて別チャンネルも同じ名前ならエラーを返す", async () => {
    const service = new EnsureChannelNameUniqueDomainService(
      mockedChannelRepository,
    );
    const channel = createChannel("times");
    const other = createChannel("times");
    mockedChannelRepository.findByName.mockResolvedValue(
      Result.ok([channel, other]),
    );

    const result = await service.handle("times", channel.getId());

    expect(Result.isErr(result)).toBe(true);
  });

  it("リポジトリのエラーはそのまま返す", async () => {
    const service = new EnsureChannelNameUniqueDomainService(
      mockedChannelRepository,
    );
    const channel = createChannel("times");
    mockedChannelRepository.findByName.mockResolvedValue(
      Result.err(new Error("db down")),
    );

    const result = await service.handle("times", channel.getId());

    expect(Result.isErr(result)).toBe(true);
    if (Result.isErr(result)) {
      expect(Result.unwrapErr(result).message).toBe("db down");
    }
  });
});
