import { Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator, type ID } from "@poporonnet/snowflakegen";
import { describe, expect, it, vi } from "vitest";
import type { ChannelId } from "./channel.js";
import { Message } from "./message.js";

vi.mock("#/id/idGenerator.js", async () => {
  const { SnowflakeIdGenerator, DefaultClock } = await import(
    "@poporonnet/snowflakegen"
  );
  return {
    idGenerator: new SnowflakeIdGenerator({
      clock: DefaultClock,
      epochSecond: 166985280n,
      workerId: 0,
    }),
  };
});

const testIdGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

type AccountId = ID<"AccountId">

const ACTOR = testIdGenerator.encodeWithBase32() as AccountId;
const CHANNEL_ID = testIdGenerator.encodeWithBase32() as unknown as ChannelId;

function makeMessage(
  overrides: { text?: string } = {},
): ReturnType<typeof Message.new> {
  return Message.new({
    text: overrides.text ?? "Hello, world!",
    channelId: CHANNEL_ID,
    authorId: ACTOR,
    actor: ACTOR,
  });
}

describe("Message.new", () => {
  describe("text バリデーション", () => {
    const validCases = [
      { label: "1文字", text: "a" },
      { label: "4000文字", text: "a".repeat(4000) },
      { label: "日本語", text: "こんにちは" },
      { label: "絵文字を含む", text: "Hello 👋 world" },
    ];
    for (const { label, text } of validCases) {
      it(`text が${label}でも生成できる`, () => {
        expect(Result.isOk(makeMessage({ text }))).toBe(true);
      });
    }

    const invalidCases = [
      { label: "空文字", text: "" },
      { label: "4001文字", text: "a".repeat(4001) },
    ];
    for (const { label, text } of invalidCases) {
      it(`text が${label}の場合はエラーになる`, () => {
        expect(Result.isErr(makeMessage({ text }))).toBe(true);
      });
    }
  });

  it("初期状態で text が正しく設定される", () => {
    const testText = "Initial message";
    const msg = Result.unwrap(makeMessage({ text: testText }));
    expect(msg.getText()).toBe(testText);
  });

  it("初期状態で channelId が正しく設定される", () => {
    const msg = Result.unwrap(makeMessage());
    expect(msg.getChannelId()).toBe(CHANNEL_ID);
  });

  it("初期状態で authorId が actor と同じ", () => {
    const msg = Result.unwrap(makeMessage());
    expect(msg.getAuthorId()).toBe(ACTOR);
  });

  it("生成時に一意の id が付与される", () => {
    const msg1 = Result.unwrap(makeMessage());
    const msg2 = Result.unwrap(makeMessage());
    expect(msg1.getId()).not.toBe(msg2.getId());
  });
});

describe("edit", () => {
  const validCases = [
    { label: "1文字", text: "x" },
    { label: "4000文字", text: "b".repeat(4000) },
    { label: "日本語に変更", text: "新しいメッセージ" },
  ];
  for (const { label, text } of validCases) {
    it(`text が${label}の場合は編集でき edited イベントが発行される`, () => {
      const msg = Result.unwrap(makeMessage());
      const res = msg.edit(text);
      expect(Result.isOk(res)).toBe(true);
      expect(msg.getText()).toBe(text);
      const events = msg.pullEvents();
      expect(events).toHaveLength(1);
      expect(events[0].eventName).toBe("message.edited");
    });
  }

  const invalidCases = [
    { label: "空文字", text: "" },
    { label: "4001文字", text: "c".repeat(4001) },
  ];
  for (const { label, text } of invalidCases) {
    it(`text が${label}の場合はエラーになり text が変わらずイベントも発行されない`, () => {
      const msg = Result.unwrap(makeMessage());
      const before = msg.getText();
      const res = msg.edit(text);
      expect(Result.isErr(res)).toBe(true);
      expect(msg.getText()).toBe(before);
      expect(msg.pullEvents()).toHaveLength(0);
    });
  }

  it("edited イベントの before/after に変更前後のテキストが入る", () => {
    const msg = Result.unwrap(makeMessage({ text: "old text" }));
    msg.edit("new text");
    const [event] = msg.pullEvents();
    expect(event.changes.before).toBe("old text");
    expect(event.changes.after).toBe("new text");
  });
});

describe("pullEvents", () => {
  it("pullEvents は破壊的取り出しで、2回目は空配列", () => {
    const msg = Result.unwrap(makeMessage());
    msg.edit("edited text");
    expect(msg.pullEvents().length).toBeGreaterThan(0);
    expect(msg.pullEvents()).toHaveLength(0);
  });

  it("複数の編集後に全イベントがまとめて取れる", () => {
    const msg = Result.unwrap(makeMessage());
    msg.edit("first edit");
    msg.edit("second edit");
    msg.edit("third edit");
    const events = msg.pullEvents();
    expect(events).toHaveLength(3);
    expect(events.map((e) => e.eventName)).toEqual([
      "message.edited",
      "message.edited",
      "message.edited",
    ]);
  });
});
