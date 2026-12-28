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
import { EditMessageService } from "./editMessage.js";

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

const createMessage = (channel: Channel) => {
  const res = Message.new({
    id: idGenerator.encodeWithBase32<Message>(),
    text: "Hello, world!",
    channelId: channel.getId(),
    actor: actorId,
  });
  if (!Result.isOk(res)) throw new Error("Failed to create message");
  return Result.unwrap(res);
};

describe("EditMessageService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("メッセージを編集できる", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new EditMessageService(
      mockedMessageRepository,
      mockedChannelRepository,
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));
    mockedMessageRepository.save.mockImplementation((m: Message) =>
      Promise.resolve(Result.ok(m)),
    );

    const result = await service.handle({
      actor: actorId,
      messageId: message.getId(),
      newText: "Edited message",
    });

    expect(Result.isOk(result)).toBe(true);
    expect(message.getText()).toBe("Edited message");
    expect(mockedMessageRepository.save).toHaveBeenCalledOnce();
  });

  it("投稿者でない場合はエラーを返す", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new EditMessageService(
      mockedMessageRepository,
      mockedChannelRepository,
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: otherActorId,
      messageId: message.getId(),
      newText: "Edited message",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(message.getText()).toBe("Hello, world!");
    expect(mockedMessageRepository.save).not.toHaveBeenCalled();
  });

  it("アーカイブされたチャンネルのメッセージは編集できない", async () => {
    const channel = createChannel(true);
    const message = createMessage(channel);
    message.pullEvents();

    const service = new EditMessageService(
      mockedMessageRepository,
      mockedChannelRepository,
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      messageId: message.getId(),
      newText: "Edited message",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedMessageRepository.save).not.toHaveBeenCalled();
  });

  it("存在しないメッセージの場合はエラーを返す", async () => {
    const service = new EditMessageService(
      mockedMessageRepository,
      mockedChannelRepository,
    );

    mockedMessageRepository.findById.mockResolvedValue(
      Result.err(new Error("Message not found")),
    );

    const result = await service.handle({
      actor: actorId,
      messageId: idGenerator.encodeWithBase32<Message>(),
      newText: "Edited message",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.findById).not.toHaveBeenCalled();
    expect(mockedMessageRepository.save).not.toHaveBeenCalled();
  });

  it("無効なテキストの場合はエラーを返す", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new EditMessageService(
      mockedMessageRepository,
      mockedChannelRepository,
    );

    mockedMessageRepository.findById.mockResolvedValue(Result.ok(message));
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle({
      actor: actorId,
      messageId: message.getId(),
      newText: "",
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedMessageRepository.save).not.toHaveBeenCalled();
  });
});
