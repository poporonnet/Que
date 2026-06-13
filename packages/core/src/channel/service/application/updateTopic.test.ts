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
import { UpdateChannelTopicService } from "./updateTopic.js";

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

const createChannel = (topic: string) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic,
    parentChannelId: Option.none(),
    isArchived: false,
  });

describe("UpdateChannelTopicService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("チャンネルトピックを変更できる", async () => {
    const channel = createChannel("old-topic");
    const service = new UpdateChannelTopicService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.save.mockImplementation((c) =>
      Promise.resolve(Result.ok(c)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newTopic: "new-topic",
    });

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getTopic()).toBe("new-topic");
    expect(mockedChannelRepository.save).toHaveBeenCalledOnce();
  });

  it("空文字列のトピックに変更できる", async () => {
    const channel = createChannel("old-topic");
    const service = new UpdateChannelTopicService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedChannelRepository.save.mockImplementation((c) =>
      Promise.resolve(Result.ok(c)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newTopic: "",
    });

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getTopic()).toBe("");
    expect(mockedChannelRepository.save).toHaveBeenCalledOnce();
  });

  it("256文字を超えるトピックではエラーを返す", async () => {
    const channel = createChannel("old-topic");
    const service = new UpdateChannelTopicService(mockedChannelRepository);

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      newTopic: "a".repeat(257),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("存在しないチャンネルの場合はエラーを返す", async () => {
    const service = new UpdateChannelTopicService(mockedChannelRepository);
    const channelId = idGenerator.encodeWithBase32<Channel>();

    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId,
      newTopic: "new-topic",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });
});
