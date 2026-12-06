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
import { UnarchiveChannelService } from "./unarchive.js";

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

const createChannel = () =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived: true,
  });

describe("UnarchiveChannelService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));
  });

  it("チャンネルのアーカイブを解除できる", async () => {
    const channel = createChannel();
    const service = new UnarchiveChannelService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    // Note: 簡単化のために子チャンネルは考慮しない(DomainServiceのテストでカバーできるため)
    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));
    mockedChannelRepository.saveMany.mockImplementation((channels: Channel[]) =>
      Promise.resolve(Result.ok(channels)),
    );

    const result = await service.handle(actorId, channel.getId());

    expect(Result.isOk(result)).toBe(true);
    expect(channel.isArchived()).toBe(false);
    expect(mockedChannelRepository.saveMany).toHaveBeenCalledOnce();
  });

  it("存在しないチャンネルの場合はエラーを返す", async () => {
    const service = new UnarchiveChannelService(mockedChannelRepository);
    const channelId = idGenerator.encodeWithBase32<Channel>();

    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle(actorId, channelId);

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.saveMany).not.toHaveBeenCalled();
  });
});
