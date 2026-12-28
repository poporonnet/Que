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
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import { FetchMessageService } from "./fetchMessage.js";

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

const actorId = idGenerator.encodeWithBase32<Account>();

const createChannel = () =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId: Option.none(),
    isArchived: false,
  });

const createMessage = (channel: Channel) =>
  Message.reconstruct({
    id: idGenerator.encodeWithBase32<Message>(),
    text: "Hello, world!",
    channelId: channel.getId(),
    authorId: actorId,
    createdAt: new Date(),
    updatedAt: Option.none(),
  });

describe("FetchMessageService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("チャンネルのメッセージを取得できる", async () => {
    const channel = createChannel();
    const messages = [createMessage(channel), createMessage(channel)];
    const service = new FetchMessageService(mockedMessageRepository);

    mockedMessageRepository.findByChannelId.mockResolvedValue(
      Result.ok(messages),
    );

    const result = await service.handle({
      channelId: channel.getId(),
      cursor: { cursor: Option.none(), limit: Option.none() },
    });

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toHaveLength(2);
    expect(mockedMessageRepository.findByChannelId).toHaveBeenCalledOnce();
  });

  it("メッセージが存在しない場合は空配列を返す", async () => {
    const channel = createChannel();
    const service = new FetchMessageService(mockedMessageRepository);

    mockedMessageRepository.findByChannelId.mockResolvedValue(Result.ok([]));

    const result = await service.handle({
      channelId: channel.getId(),
      cursor: { cursor: Option.none(), limit: Option.none() },
    });

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toHaveLength(0);
  });

  it("before カーソル付きで取得できる", async () => {
    const channel = createChannel();
    const messages = [createMessage(channel)];
    const beforeId = idGenerator.encodeWithBase32<Message>();
    const service = new FetchMessageService(mockedMessageRepository);

    mockedMessageRepository.findByChannelId.mockResolvedValue(
      Result.ok(messages),
    );

    const result = await service.handle({
      channelId: channel.getId(),
      cursor: {
        cursor: Option.some({ before: beforeId }),
        limit: Option.some(10),
      },
    });

    expect(Result.isOk(result)).toBe(true);
    expect(mockedMessageRepository.findByChannelId).toHaveBeenCalledWith(
      channel.getId(),
      {
        cursor: Option.some({ before: beforeId }),
        limit: Option.some(10),
      },
    );
  });

  it("after カーソル付きで取得できる", async () => {
    const channel = createChannel();
    const messages = [createMessage(channel)];
    const afterId = idGenerator.encodeWithBase32<Message>();
    const service = new FetchMessageService(mockedMessageRepository);

    mockedMessageRepository.findByChannelId.mockResolvedValue(
      Result.ok(messages),
    );

    const result = await service.handle({
      channelId: channel.getId(),
      cursor: {
        cursor: Option.some({ after: afterId }),
        limit: Option.some(20),
      },
    });

    expect(Result.isOk(result)).toBe(true);
    expect(mockedMessageRepository.findByChannelId).toHaveBeenCalledWith(
      channel.getId(),
      {
        cursor: Option.some({ after: afterId }),
        limit: Option.some(20),
      },
    );
  });

  it("リポジトリのエラーが伝播する", async () => {
    const channel = createChannel();
    const service = new FetchMessageService(mockedMessageRepository);

    mockedMessageRepository.findByChannelId.mockResolvedValue(
      Result.err(new Error("DB error")),
    );

    const result = await service.handle({
      channelId: channel.getId(),
      cursor: { cursor: Option.none(), limit: Option.none() },
    });

    expect(Result.isErr(result)).toBe(true);
  });
});
