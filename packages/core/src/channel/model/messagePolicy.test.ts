import { Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it } from "vitest";
import type { Account } from "#/account/model/account.js";
import type { Channel } from "./channel.js";
import { Message } from "./message.js";
import { MessagePolicy } from "./messagePolicy.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const authorId = idGenerator.encodeWithBase32<Account>();
const otherId = idGenerator.encodeWithBase32<Account>();

const createMessage = () => {
  const res = Message.new({
    id: idGenerator.encodeWithBase32<Message>(),
    text: "Hello, world!",
    channelId: idGenerator.encodeWithBase32<Channel>(),
    actor: authorId,
  });
  if (!Result.isOk(res)) throw new Error("Failed to create message");
  return Result.unwrap(res);
};

describe("MessagePolicy", () => {
  it("作成者本人はメッセージを編集できる", () => {
    const message = createMessage();
    const result = MessagePolicy.authorize(authorId, "edit", message);
    expect(Result.isOk(result)).toBe(true);
  });

  it("作成者本人はメッセージを削除できる", () => {
    const message = createMessage();
    const result = MessagePolicy.authorize(authorId, "delete", message);
    expect(Result.isOk(result)).toBe(true);
  });

  it("他人はメッセージを編集できない", () => {
    const message = createMessage();
    const result = MessagePolicy.authorize(otherId, "edit", message);
    expect(Result.isErr(result)).toBe(true);
  });

  it("他人はメッセージを削除できない", () => {
    const message = createMessage();
    const result = MessagePolicy.authorize(otherId, "delete", message);
    expect(Result.isErr(result)).toBe(true);
  });
});
