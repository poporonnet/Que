import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it, vi } from "vitest";
import type { ChannelId } from "./channel.js";
import { Channel } from "./channel.js";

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

const ACTOR = testIdGenerator.encodeWithBase32() as unknown as Parameters<
  Channel["archive"]
>[0];
const PARENT_ID = testIdGenerator.encodeWithBase32<Channel>();

const validBase32 = "MFRA====";

function makeChannel(
  overrides: {
    name?: string;
    topic?: string;
    parentChannelId?: string;
    ancestors?: ChannelId[];
  } = {},
): ReturnType<typeof Channel.new> {
  return Channel.new({
    id: testIdGenerator.encodeWithBase32<Channel>(),
    name: overrides.name ?? "general",
    topic: overrides.topic ?? "話題",
    actor: ACTOR,
    parentChannelId:
      overrides.parentChannelId !== undefined
        ? Option.some(overrides.parentChannelId as ChannelId)
        : Option.none(),
    ancestors: overrides.ancestors ?? [],
  });
}

describe("Channel.new", () => {
  describe("name バリデーション", () => {
    const validCases = [
      { label: "1文字", name: "a" },
      { label: "32文字", name: "a".repeat(32) },
      { label: "日本語", name: "テスト" },
      { label: "記号を含む", name: "hello-world" },
    ];
    for (const { label, name } of validCases) {
      it(`name が${label}でも生成できる`, () => {
        expect(Result.isOk(makeChannel({ name }))).toBe(true);
      });
    }

    const invalidCases = [
      { label: "空文字", name: "" },
      { label: "33文字", name: "a".repeat(33) },
      { label: "制御文字", name: "hello\x00world" },
      { label: "改行文字", name: "hello\nworld" },
    ];
    for (const { label, name } of invalidCases) {
      it(`name が${label}の場合はエラーになる`, () => {
        expect(Result.isErr(makeChannel({ name }))).toBe(true);
      });
    }
  });

  describe("topic バリデーション", () => {
    const validCases = [
      { label: "空文字", topic: "" },
      { label: "256文字", topic: "a".repeat(256) },
      { label: "日本語", topic: "これはトピックです" },
    ];
    for (const { label, topic } of validCases) {
      it(`topic が${label}でも生成できる`, () => {
        expect(Result.isOk(makeChannel({ topic }))).toBe(true);
      });
    }

    const invalidCases = [
      { label: "257文字", topic: "a".repeat(257) },
      { label: "制御文字", topic: "topic\x01" },
    ];
    for (const { label, topic } of invalidCases) {
      it(`topic が${label}の場合はエラーになる`, () => {
        expect(Result.isErr(makeChannel({ topic }))).toBe(true);
      });
    }
  });

  it("parentChannelId なしで生成するとトップレベルになる", () => {
    const ch = Result.unwrap(makeChannel());
    expect(Option.isNone(ch.getParentChannelId())).toBe(true);
  });

  it("有効な parentChannelId (Base32) で生成できる", () => {
    const ch = Result.unwrap(makeChannel({ parentChannelId: validBase32 }));
    expect(Option.isSome(ch.getParentChannelId())).toBe(true);
  });

  it("無効な parentChannelId でエラー", () => {
    expect(
      Result.isErr(makeChannel({ parentChannelId: "invalid-base32!!" })),
    ).toBe(true);
  });

  it("生成時に channel.created イベントが1件発行される", () => {
    const ch = Result.unwrap(makeChannel());
    const events = ch.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.created");
  });

  it("isArchived は初期状態で false", () => {
    const ch = Result.unwrap(makeChannel());
    expect(ch.isArchived()).toBe(false);
  });
});

describe("updateName", () => {
  const validCases = [
    { label: "1文字", name: "x" },
    { label: "32文字", name: "b".repeat(32) },
  ];
  for (const { label, name } of validCases) {
    it(`name が${label}の場合は名前が変わり nameChanged イベントが発行される`, () => {
      const ch = Result.unwrap(makeChannel());
      ch.pullEvents(); // new のイベントを捨てる
      const res = ch.updateName(ACTOR, name);
      expect(Result.isOk(res)).toBe(true);
      expect(ch.getName()).toBe(name);
      const events = ch.pullEvents();
      expect(events).toHaveLength(1);
      expect(events[0].eventName).toBe("channel.name.changed");
    });
  }

  const invalidCases = [
    { label: "空文字", name: "" },
    { label: "33文字", name: "c".repeat(33) },
    { label: "制御文字", name: "bad\x00name" },
  ];
  for (const { label, name } of invalidCases) {
    it(`name が${label}の場合はエラーになり名前が変わらずイベントも発行されない`, () => {
      const ch = Result.unwrap(makeChannel());
      const before = ch.getName();
      ch.pullEvents();
      const res = ch.updateName(ACTOR, name);
      expect(Result.isErr(res)).toBe(true);
      expect(ch.getName()).toBe(before);
      expect(ch.pullEvents()).toHaveLength(0);
    });
  }

  it("アーカイブ済みチャンネルの名前は変更できない", () => {
    const ch = Result.unwrap(makeChannel({ name: "original" }));
    ch.archive(ACTOR);
    ch.pullEvents();
    const res = ch.updateName(ACTOR, "renamed");
    expect(Result.isErr(res)).toBe(true);
    if (Result.isErr(res)) {
      expect(Result.unwrapErr(res).message).toBe("Channel is archived");
    }
    expect(ch.getName()).toBe("original");
    expect(ch.pullEvents()).toHaveLength(0);
  });

  it("nameChanged イベントの before/after に変更前後の名前が入る", () => {
    const ch = Result.unwrap(makeChannel({ name: "old" }));
    ch.pullEvents();
    ch.updateName(ACTOR, "new");
    const [event] = ch.pullEvents();
    expect(event.changes.before).toBe("old");
    expect(event.changes.after).toBe("new");
  });
});

describe("updateTopic", () => {
  const validCases = [
    { label: "空文字", topic: "" },
    { label: "256文字", topic: "t".repeat(256) },
  ];
  for (const { label, topic } of validCases) {
    it(`topic が${label}の場合はトピックが変わり topicChanged イベントが発行される`, () => {
      const ch = Result.unwrap(makeChannel());
      ch.pullEvents();
      const res = ch.updateTopic(ACTOR, topic);
      expect(Result.isOk(res)).toBe(true);
      expect(ch.getTopic()).toBe(topic);
      const events = ch.pullEvents();
      expect(events).toHaveLength(1);
      expect(events[0].eventName).toBe("channel.topic.changed");
    });
  }

  const invalidCases = [
    { label: "257文字", topic: "t".repeat(257) },
    { label: "制御文字", topic: "bad\x01topic" },
  ];
  for (const { label, topic } of invalidCases) {
    it(`topic が${label}の場合はエラーになりトピックが変わらずイベントも発行されない`, () => {
      const ch = Result.unwrap(makeChannel({ topic: "original" }));
      ch.pullEvents();
      const res = ch.updateTopic(ACTOR, topic);
      expect(Result.isErr(res)).toBe(true);
      expect(ch.getTopic()).toBe("original");
      expect(ch.pullEvents()).toHaveLength(0);
    });
  }

  it("topicChanged イベントの before/after に変更前後のトピックが入る", () => {
    const ch = Result.unwrap(makeChannel({ topic: "before-topic" }));
    ch.pullEvents();
    ch.updateTopic(ACTOR, "after-topic");
    const [event] = ch.pullEvents();
    expect(event.changes.before).toBe("before-topic");
    expect(event.changes.after).toBe("after-topic");
  });

  it("アーカイブ済みチャンネルのトピックは変更できない", () => {
    const ch = Result.unwrap(makeChannel({ topic: "original" }));
    ch.archive(ACTOR);
    ch.pullEvents();
    const res = ch.updateTopic(ACTOR, "new-topic");
    expect(Result.isErr(res)).toBe(true);
    expect(ch.getTopic()).toBe("original");
    expect(ch.pullEvents()).toHaveLength(0);
  });
});

describe("archive", () => {
  it("archive するとアーカイブ済みになり archived イベントが発行される", () => {
    const ch = Result.unwrap(makeChannel());
    ch.pullEvents();
    ch.archive(ACTOR);
    expect(ch.isArchived()).toBe(true);
    const events = ch.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.archived");
  });

  it("すでにアーカイブ済みに再 archive しても状態変化なし・イベントなし", () => {
    const ch = Result.unwrap(makeChannel());
    ch.archive(ACTOR);
    ch.pullEvents();
    ch.archive(ACTOR);
    expect(ch.isArchived()).toBe(true);
    expect(ch.pullEvents()).toHaveLength(0);
  });
});

describe("unarchive", () => {
  it("unarchive するとアーカイブが解除され unarchived イベントが発行される", () => {
    const ch = Result.unwrap(makeChannel());
    ch.archive(ACTOR);
    ch.pullEvents();
    ch.unarchive(ACTOR);
    expect(ch.isArchived()).toBe(false);
    const events = ch.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.unarchived");
  });

  it("非アーカイブ状態で unarchive しても状態変化なし・イベントなし", () => {
    const ch = Result.unwrap(makeChannel());
    ch.pullEvents();
    ch.unarchive(ACTOR);
    expect(ch.isArchived()).toBe(false);
    expect(ch.pullEvents()).toHaveLength(0);
  });
});

describe("changeParent", () => {
  it("別の親チャンネルに変更すると positionChanged イベントが発行される", () => {
    const ch = Result.unwrap(makeChannel());
    ch.pullEvents();
    ch.changeParent(ACTOR, Option.some(PARENT_ID));
    expect(Option.isSome(ch.getParentChannelId())).toBe(true);
    const events = ch.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.position.changed");
  });

  it("親チャンネルなしに変更するとトップレベルになる", () => {
    const ch = Result.unwrap(makeChannel({ parentChannelId: validBase32 }));
    ch.pullEvents();
    ch.changeParent(ACTOR, Option.none());
    expect(Option.isNone(ch.getParentChannelId())).toBe(true);
  });

  it("positionChanged イベントの before/after に変更前後の親チャンネルIDが入る（親なしのときは空文字）", () => {
    const ch = Result.unwrap(makeChannel());
    ch.pullEvents();
    ch.changeParent(ACTOR, Option.some(PARENT_ID));
    const [event] = ch.pullEvents();
    expect(event.changes.before).toBe("");
    expect(event.changes.after).toBe(PARENT_ID);
  });

  it("アーカイブ済みのチャンネルは親チャンネルを変更できずイベントも発行されない", () => {
    const ch = Result.unwrap(makeChannel());
    ch.archive(ACTOR);
    ch.pullEvents();
    const res = ch.changeParent(ACTOR, Option.some(PARENT_ID));
    expect(Result.isErr(res)).toBe(true);
    expect(ch.pullEvents()).toHaveLength(0);
  });
});

describe("pullEvents", () => {
  it("pullEvents は破壊的取り出しで、2回目は空配列", () => {
    const ch = Result.unwrap(makeChannel());
    expect(ch.pullEvents().length).toBeGreaterThan(0);
    expect(ch.pullEvents()).toHaveLength(0);
  });

  it("複数の操作後に全イベントがまとめて取れる", () => {
    const ch = Result.unwrap(makeChannel());
    ch.pullEvents(); // created を捨てる
    ch.updateName(ACTOR, "renamed");
    ch.updateTopic(ACTOR, "new topic");
    ch.archive(ACTOR);
    const events = ch.pullEvents();
    expect(events).toHaveLength(3);
    expect(events.map((e) => e.eventName)).toEqual([
      "channel.name.changed",
      "channel.topic.changed",
      "channel.archived",
    ]);
  });
});
