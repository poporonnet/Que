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
import { DeleteMessageDomainService } from "./deleteMessage.js";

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

describe("DeleteMessageDomainService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("メッセージを削除できる", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageDomainService(mockedChannelRepository);
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle(message, actorId);

    expect(Result.isOk(result)).toBe(true);
    expect(message.getText()).toBe("");
    const events = message.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("message.deleted");
  });

  it("投稿者でない場合はエラーを返す", async () => {
    const channel = createChannel();
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageDomainService(mockedChannelRepository);
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle(message, otherActorId);

    expect(Result.isErr(result)).toBe(true);
    expect(message.getText()).toBe("Hello, world!");
    expect(message.pullEvents()).toHaveLength(0);
  });

  it("アーカイブされたチャンネルのメッセージは削除できない", async () => {
    const channel = createChannel(true);
    const message = createMessage(channel);
    message.pullEvents();

    const service = new DeleteMessageDomainService(mockedChannelRepository);
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

    const result = await service.handle(message, actorId);

    expect(Result.isErr(result)).toBe(true);
    expect(message.getText()).toBe("Hello, world!");
    expect(message.pullEvents()).toHaveLength(0);
  });
});
