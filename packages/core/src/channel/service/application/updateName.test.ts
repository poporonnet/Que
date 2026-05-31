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
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const actorId = idGenerator.encodeWithBase32<Account>();

const createChannel = (name: string) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name,
    topic: "",
    parentChannelId: Option.none(),
    isArchived: false,
  });

describe("UpdateChannelNameService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("チャンネル名を変更できる", async () => {
    const channel = createChannel("old-name");
    const service = new UpdateChannelNameService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.save.mockImplementation((c) =>
      Promise.resolve(Result.ok(c)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newName: "new-name",
    });

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getName()).toBe("new-name");
    expect(mockedChannelRepository.save).toHaveBeenCalledOnce();
  });

  it("無効なチャンネル名ではエラーを返す", async () => {
    const channel = createChannel("old-name");
    const service = new UpdateChannelNameService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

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
