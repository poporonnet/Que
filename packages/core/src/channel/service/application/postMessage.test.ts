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
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import { PostMessageService } from "./postMessage.js";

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

const mockedMessageRepository = {
  save: vi.fn(),
  findByChannelId: vi.fn(),
  findById: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<MessageRepository>;

const actorId = idGenerator.encodeWithBase32<Account>();

const createChannel = (isArchived: boolean) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived,
  });

describe("PostMessageService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("メッセージを投稿できる", async () => {
    const channel = createChannel(false);
    const service = new PostMessageService(
      idGenerator,
      mockedChannelRepository,
      mockedMessageRepository,
    );

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedMessageRepository.save.mockImplementation((message) =>
      Promise.resolve(Result.ok(message)),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      text: "Hello, world!",
    });

    expect(Result.isOk(result)).toBe(true);
    const message = Result.unwrap(result);
    expect(message.getText()).toBe("Hello, world!");
    expect(message.getAuthorId()).toBe(actorId);
    expect(message.getChannelId()).toBe(channel.getId());
    expect(mockedMessageRepository.save).toHaveBeenCalledOnce();
  });

  it("アーカイブ済みチャンネルにはメッセージを投稿できない", async () => {
    const channel = createChannel(true);
    const service = new PostMessageService(
      idGenerator,
      mockedChannelRepository,
      mockedMessageRepository,
    );

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      text: "Hello!",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedMessageRepository.save).not.toHaveBeenCalled();
  });

  it("存在しないチャンネルの場合はエラーを返す", async () => {
    const service = new PostMessageService(
      idGenerator,
      mockedChannelRepository,
      mockedMessageRepository,
    );

    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: idGenerator.encodeWithBase32<Channel>(),
      text: "Hello!",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedMessageRepository.save).not.toHaveBeenCalled();
  });

  it("リポジトリのエラーが伝播する", async () => {
    const channel = createChannel(false);
    const service = new PostMessageService(
      idGenerator,
      mockedChannelRepository,
      mockedMessageRepository,
    );

    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedMessageRepository.save.mockResolvedValue(
      Result.err(new Error("DB error")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      text: "Hello!",
    });

    expect(Result.isErr(result)).toBe(true);
  });
});
