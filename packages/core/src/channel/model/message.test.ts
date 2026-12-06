import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it, vi } from "vitest";
import type { AccountId } from "#/account/model/account.js";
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

const MESSAGE_ID = testIdGenerator.encodeWithBase32<Message>();
const ACTOR = testIdGenerator.encodeWithBase32() as AccountId;
const CHANNEL_ID = testIdGenerator.encodeWithBase32() as unknown as ChannelId;

function makeMessage(
  overrides: { text?: string } = {},
): ReturnType<typeof Message.new> {
  return Message.new({
    id: MESSAGE_ID,
    text: overrides.text ?? "Hello, world!",
    channelId: CHANNEL_ID,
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
      { label: "改行のみ", text: "\n" },
      { label: "複数の改行のみ", text: "\n\n\n" },
      { label: "空白のみ", text: "   " },
      { label: "改行と空白混在（結果が空）", text: "\n \n" },
    ];
    for (const { label, text } of invalidCases) {
      it(`text が${label}の場合はエラーになる`, () => {
        expect(Result.isErr(makeMessage({ text }))).toBe(true);
      });
    }
  });

  describe("text の先頭末尾の改行と空白処理", () => {
    const trimCases = [
      { label: "先頭の改行が削除される", input: "\nHello", expected: "Hello" },
      { label: "末尾の改行が削除される", input: "Hello\n", expected: "Hello" },
      {
        label: "先頭末尾の改行が削除される",
        input: "\nHello\n",
        expected: "Hello",
      },
      { label: "先頭の空白が削除される", input: "   Hello", expected: "Hello" },
      { label: "末尾の空白が削除される", input: "Hello   ", expected: "Hello" },
      {
        label: "先頭末尾の空白と改行が削除される",
        input: "\n  Hello  \n",
        expected: "Hello",
      },
      {
        label: "中間の改行は保持される",
        input: "Hello\nWorld",
        expected: "Hello\nWorld",
      },
      {
        label: "複数行テキスト",
        input: "Hello\nWorld\nFoo",
        expected: "Hello\nWorld\nFoo",
      },
      {
        label: "先頭に改行がある複数行テキスト",
        input: "\nHello\nWorld",
        expected: "Hello\nWorld",
      },
      {
        label: "末尾に改行がある複数行テキスト",
        input: "Hello\nWorld\n",
        expected: "Hello\nWorld",
      },
      {
        label: "先頭末尾に改行がある複数行テキスト",
        input: "\nHello\nWorld\n",
        expected: "Hello\nWorld",
      },
      {
        label: "複数行の間に空行がある",
        input: "Hello\n\nWorld",
        expected: "Hello\n\nWorld",
      },
    ];
    for (const { label, input, expected } of trimCases) {
      it(label, () => {
        const msg = Result.unwrap(makeMessage({ text: input }));
        expect(msg.getText()).toBe(expected);
      });
    }
  });

  it("初期状態で id が正しく設定される", () => {
    const msg = Result.unwrap(makeMessage());
    expect(msg.getId()).toBe(MESSAGE_ID);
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

  it("生成時に message.created イベントが1件発行される", () => {
    const msg = Result.unwrap(makeMessage());
    const events = msg.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("message.created");
    expect(events[0].changes.after).toBe(msg.getText());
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
      msg.pullEvents(); // massage.createdイベントを捨てる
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
    { label: "改行のみ", text: "\n" },
    { label: "複数の改行のみ", text: "\n\n\n" },
    { label: "空白のみ", text: "   " },
    { label: "改行と空白混在（結果が空）", text: "\n \n" },
  ];
  for (const { label, text } of invalidCases) {
    it(`text が${label}の場合はエラーになり text が変わらずイベントも発行されない`, () => {
      const msg = Result.unwrap(makeMessage());
      msg.pullEvents(); // massage.createdイベントを捨てる
      const before = msg.getText();
      const res = msg.edit(text);
      expect(Result.isErr(res)).toBe(true);
      expect(msg.getText()).toBe(before);
      expect(msg.pullEvents()).toHaveLength(0);
    });
  }

  describe("edit時の先頭末尾の改行と空白処理", () => {
    const editTrimCases = [
      {
        label: "先頭の改行が削除される",
        input: "\nnew text",
        expected: "new text",
      },
      {
        label: "末尾の改行が削除される",
        input: "new text\n",
        expected: "new text",
      },
      {
        label: "先頭末尾の改行が削除される",
        input: "\nnew text\n",
        expected: "new text",
      },
      {
        label: "先頭末尾の空白と改行が削除される",
        input: "\n  new text  \n",
        expected: "new text",
      },
      {
        label: "中間の改行は保持される",
        input: "new\ntext",
        expected: "new\ntext",
      },
      {
        label: "複数行テキスト",
        input: "line1\nline2\nline3",
        expected: "line1\nline2\nline3",
      },
      {
        label: "先頭に改行がある複数行テキスト",
        input: "\nline1\nline2",
        expected: "line1\nline2",
      },
      {
        label: "末尾に改行がある複数行テキスト",
        input: "line1\nline2\n",
        expected: "line1\nline2",
      },
      {
        label: "先頭末尾に改行がある複数行テキスト",
        input: "\nline1\nline2\n",
        expected: "line1\nline2",
      },
      {
        label: "複数行の間に空行がある",
        input: "line1\n\nline2",
        expected: "line1\n\nline2",
      },
    ];
    for (const { label, input, expected } of editTrimCases) {
      it(label, () => {
        const msg = Result.unwrap(makeMessage());
        msg.pullEvents(); // massage.createdイベントを捨てる
        const res = msg.edit(input);
        expect(Result.isOk(res)).toBe(true);
        expect(msg.getText()).toBe(expected);
        const events = msg.pullEvents();
        expect(events).toHaveLength(1);
        expect(events[0].changes.after).toBe(expected);
      });
    }
  });

  it("edited イベントの before/after に変更前後のテキストが入る", () => {
    const msg = Result.unwrap(makeMessage({ text: "old text" }));
    msg.pullEvents(); // massage.createdイベントを捨てる
    msg.edit("new text");
    const [event] = msg.pullEvents();
    expect(event.changes.before).toBe("old text");
    expect(event.changes.after).toBe("new text");
  });
});

describe("createdAt / updatedAt", () => {
  it("新規作成直後は createdAt が設定され、updatedAt は None", () => {
    const before = new Date();
    const msg = Result.unwrap(makeMessage());
    const after = new Date();

    expect(msg.getCreatedAt().getTime()).toBeGreaterThanOrEqual(
      before.getTime(),
    );
    expect(msg.getCreatedAt().getTime()).toBeLessThanOrEqual(after.getTime());
    expect(Option.isNone(msg.getUpdatedAt())).toBe(true);
  });

  it("編集すると updatedAt が Some になり、createdAt は変わらない", () => {
    const msg = Result.unwrap(makeMessage());
    const createdAt = msg.getCreatedAt();

    msg.edit("edited text");

    expect(Option.isSome(msg.getUpdatedAt())).toBe(true);
    expect(Option.unwrap(msg.getUpdatedAt()).getTime()).toBeGreaterThanOrEqual(
      createdAt.getTime(),
    );
    expect(msg.getCreatedAt()).toBe(createdAt);
  });

  it("編集に失敗した場合 updatedAt は None のまま", () => {
    const msg = Result.unwrap(makeMessage());

    expect(Result.isErr(msg.edit(""))).toBe(true);

    expect(Option.isNone(msg.getUpdatedAt())).toBe(true);
  });

  it("reconstruct で渡した時刻を保持する", () => {
    const createdAt = new Date("2026-05-06T01:37:00.000Z");
    const updatedAt = new Date("2026-05-06T02:00:00.000Z");
    const msg = Message.reconstruct({
      id: MESSAGE_ID,
      text: "hello",
      channelId: CHANNEL_ID,
      authorId: ACTOR,
      createdAt,
      updatedAt: Option.some(updatedAt),
    });

    expect(msg.getCreatedAt()).toBe(createdAt);
    expect(Option.unwrap(msg.getUpdatedAt())).toBe(updatedAt);
  });
});

describe("delete", () => {
  it("メッセージを削除でき deleted イベントが発行される", () => {
    const msg = Result.unwrap(makeMessage());
    msg.pullEvents(); // massage.createdイベントを捨てる
    const res = msg.delete(ACTOR);
    expect(Result.isOk(res)).toBe(true);
    const events = msg.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("message.deleted");
  });

  it("deleted イベントの before/after に変更前後のテキストが入る", () => {
    const msg = Result.unwrap(makeMessage({ text: "old text" }));
    msg.pullEvents(); // massage.createdイベントを捨てる
    msg.delete(ACTOR);
    const [event] = msg.pullEvents();
    expect(event.changes.before).toBe("old text");
    expect(event.changes.after).toBe("");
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
    expect(events).toHaveLength(4);
    expect(events.map((e) => e.eventName)).toEqual([
      "message.created",
      "message.edited",
      "message.edited",
      "message.edited",
    ]);
  });
});
