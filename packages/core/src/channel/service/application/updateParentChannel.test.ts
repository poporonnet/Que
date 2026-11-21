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
import { UpdateParentChannelService } from "./updateParentChannel.js";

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

const createChannel = (isArchived = false) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived,
  });

describe("UpdateParentChannelService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));
  });

  it("別の親チャンネルに移動できる", async () => {
    const channel = createChannel();
    const newParentId = idGenerator.encodeWithBase32<Channel>();
    const service = new UpdateParentChannelService(mockedChannelRepository);

    mockedChannelRepository.findById
      .mockResolvedValueOnce(Result.ok(channel))
      .mockResolvedValueOnce(
        Result.ok(
          Channel.reconstruct({
            id: newParentId,
            name: "parent",
            topic: "",
            parentChannelId: Option.none(),
            isArchived: false,
          }),
        ),
      );
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));
    mockedChannelRepository.save.mockImplementation((c: Channel) =>
      Promise.resolve(Result.ok(c)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newParentChannelId: Option.some(newParentId),
    });

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getParentChannelId()).toEqual(Option.some(newParentId));
    expect(mockedChannelRepository.save).toHaveBeenCalledOnce();
  });

  it("トップレベルに移動できる", async () => {
    const parentId = idGenerator.encodeWithBase32<Channel>();
    const channel = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "general",
      topic: "",
      parentChannelId: Option.some(parentId),
      isArchived: false,
    });
    const service = new UpdateParentChannelService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.save.mockImplementation((c: Channel) =>
      Promise.resolve(Result.ok(c)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newParentChannelId: Option.none(),
    });

    expect(Result.isOk(result)).toBe(true);
    expect(Option.isNone(channel.getParentChannelId())).toBe(true);
    expect(mockedChannelRepository.save).toHaveBeenCalledOnce();
  });

  it("存在しないチャンネルの場合はエラーを返す", async () => {
    const service = new UpdateParentChannelService(mockedChannelRepository);
    const channelId = idGenerator.encodeWithBase32<Channel>();

    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId,
      newParentChannelId: Option.none(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("アーカイブ済みチャンネルは移動できない", async () => {
    const channel = createChannel(true);
    const service = new UpdateParentChannelService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newParentChannelId: Option.none(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });
  it.each(["Channel not found", "repository error"])(
    "親の取得に失敗した場合は保存しない: %s",
    async (message) => {
      const channel = createChannel();
      const service = new UpdateParentChannelService(mockedChannelRepository);
      mockedChannelRepository.findById
        .mockResolvedValueOnce(Result.ok(channel))
        .mockResolvedValueOnce(Result.err(new Error(message)));

      const result = await service.handle({
        actor: actorId,
        channelId: channel.getId(),
        newParentChannelId: Option.some(
          idGenerator.encodeWithBase32<Channel>(),
        ),
      });

      expect(Result.unwrapErr(result).message).toBe(
        message === "Channel not found"
          ? "Parent channel is not found"
          : message,
      );
      expect(mockedChannelRepository.save).not.toHaveBeenCalled();
      expect(mockedChannelRepository.find).not.toHaveBeenCalled();
    },
  );
});
