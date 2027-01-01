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
import { Message } from "#/channel/model/message.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import { DeleteMessageDomainService } from "#/channel/service/domain/deleteMessage.js";
import { DeleteMessageService } from "./deleteMessage.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const mockedMessageRepository = {
  save: vi.fn(),
  findByChannelId: vi.fn(),
  findById: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<MessageRepository>;

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const actorId = idGenerator.encodeWithBase32<Account>();
const otherActorId = idGenerator.encodeWithBase32<Account>();

const createChannel = (isArchived = false) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived,
  });

const createMessage = (channel: Channel, authorId = actorId) => {
  const res = Message.new({
    id: idGenerator.encodeWithBase32<Message>(),
    text: "Hello, world!",
    channelId: channel.getId(),
    actor: authorId,
  });
  if (!Result.isOk(res)) throw new Error("Failed to create message");
  return Result.unwrap(res);
};

describe("DeleteMessageService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("メッセージを削除できる", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedMessageRepository.delete.mockResolvedValue(Result.ok(undefined));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      messageId: message.getId(),
    });

    expect(Result.isOk(result)).toBe(true);
    const events = message.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("message.deleted");
    expect(mockedMessageRepository.delete).toHaveBeenCalledExactlyOnceWith(
      message.getId(),
    );
  });

  it("投稿者でない場合はエラーを返す", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: otherActorId,
      channelId: channel.getId(),
      messageId: message.getId(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedMessageRepository.delete).not.toHaveBeenCalled();
  });

  it("アーカイブされたチャンネルのメッセージは削除できない", async () => {
    const channel = createChannel(true);
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      messageId: message.getId(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedMessageRepository.delete).not.toHaveBeenCalled();
  });

  it("チャンネルが存在しない場合はエラーを返す", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      messageId: message.getId(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe("Channel not found");
    expect(mockedMessageRepository.delete).not.toHaveBeenCalled();
  });

  it("存在しないメッセージの場合はエラーを返す", async () => {
    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(
      Result.err(new Error("Message not found")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: idGenerator.encodeWithBase32<Channel>(),
      messageId: idGenerator.encodeWithBase32<Message>(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.findById).not.toHaveBeenCalled();
    expect(mockedMessageRepository.delete).not.toHaveBeenCalled();
  });

  it("指定したチャンネルに属さないメッセージは削除できない", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      channelId: idGenerator.encodeWithBase32<Channel>(),
      messageId: message.getId(),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe("Message not found");
    expect(message.pullEvents()).toHaveLength(0);
    expect(mockedMessageRepository.delete).not.toHaveBeenCalled();
  });

  it("リポジトリでの削除に失敗した場合はエラーを返す", async () => {
    const channel = createChannel();
    const message = createMessage(channel);

    const service = new DeleteMessageService(
      mockedMessageRepository,
      new DeleteMessageDomainService(mockedChannelRepository),
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedMessageRepository.delete.mockResolvedValue(
      Result.err(new Error("Failed to delete")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId: channel.getId(),
      messageId: message.getId(),
    });

    expect(Result.isErr(result)).toBe(true);
  });
});
