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
import { UpdateChannelNameService } from "./updateName.js";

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

const createChannel = (name: string, isArchived = false) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name,
    topic: "",
    parentChannelId: Option.none(),
    isArchived,
  });

describe("UpdateChannelNameService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("チャンネル名を変更できる", async () => {
    const channel = createChannel("old-name");
    const service = new UpdateChannelNameService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.findByName.mockResolvedValue(Result.ok([]));
    mockedChannelRepository.save.mockImplementation((c) =>
      Promise.resolve(Result.ok(c)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newName: "new-name",
    });

    expect(Result.isOk(result)).toBe(true);
    if (Result.isOk(result)) {
      expect(Result.unwrap(result)).toBe("new-name");
    }
    expect(channel.getName()).toBe("new-name");
    expect(mockedChannelRepository.save).toHaveBeenCalledOnce();
  });

  it("アーカイブ済みチャンネルの名前は変更できない", async () => {
    const channel = createChannel("old-name", true);
    const service = new UpdateChannelNameService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newName: "new-name",
    });

    expect(Result.isErr(result)).toBe(true);
    if (Result.isErr(result)) {
      expect(Result.unwrapErr(result).message).toBe("Channel is archived");
    }
    expect(channel.getName()).toBe("old-name");
    expect(mockedChannelRepository.findByName).not.toHaveBeenCalled();
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("別のチャンネルと同じ名前には変更できない", async () => {
    const channel = createChannel("old-name");
    const other = createChannel("times");
    const service = new UpdateChannelNameService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.findByName.mockResolvedValue(Result.ok([other]));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newName: "times",
    });

    expect(Result.isErr(result)).toBe(true);
    if (Result.isErr(result)) {
      expect(Result.unwrapErr(result).message).toBe(
        "Channel name is duplicated",
      );
    }
    expect(channel.getName()).toBe("old-name");
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("無効なチャンネル名ではエラーを返す", async () => {
    const channel = createChannel("old-name");
    const service = new UpdateChannelNameService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.findByName.mockResolvedValue(Result.ok([]));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newName: "",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("存在しないチャンネルの場合はエラーを返す", async () => {
    const service = new UpdateChannelNameService(mockedChannelRepository);
    const channelId = idGenerator.encodeWithBase32<Channel>();

    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId,
      newName: "new-name",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });
});
