import { Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Account } from "#/account/model/account.js";
import type { Channel } from "#/channel/model/channel.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import { PostMessageService } from "./postMessage.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const mockedMessageRepository = {
  save: vi.fn(),
  findByChannelId: vi.fn(),
} as const satisfies MessageRepository;

const actorId = idGenerator.encodeWithBase32<Account>();
const channelId = idGenerator.encodeWithBase32<Channel>();

describe("PostMessageService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("メッセージを投稿できる", async () => {
    const service = new PostMessageService(
      idGenerator,
      mockedMessageRepository,
    );

    mockedMessageRepository.save.mockResolvedValue(Result.ok(undefined));

    const result = await service.handle({
      actor: actorId,
      channelId,
      text: "Hello, world!",
    });

    expect(Result.isOk(result)).toBe(true);
    const message = Result.unwrap(result);
    expect(message.getText()).toBe("Hello, world!");
    expect(message.getAuthorId()).toBe(actorId);
    expect(message.getChannelId()).toBe(channelId);
    expect(mockedMessageRepository.save).toHaveBeenCalledOnce();
  });

  it("リポジトリのエラーが伝播する", async () => {
    const service = new PostMessageService(
      idGenerator,
      mockedMessageRepository,
    );

    mockedMessageRepository.save.mockResolvedValue(
      Result.err(new Error("DB error")),
    );

    const result = await service.handle({
      actor: actorId,
      channelId,
      text: "Hello!",
    });

    expect(Result.isErr(result)).toBe(true);
  });
});
