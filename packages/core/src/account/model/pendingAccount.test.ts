import { Option, Result } from "@mikuroxina/mini-fn";
import { describe, expect, it, vi } from "vitest";
import { Account } from "./account.js";
import { PendingAccount } from "./pendingAccount.js";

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

describe("PendingAccount.new", () => {
  it("new でインスタンスが作成され account.created イベントが発火される", () => {
    const pending = PendingAccount.new();

    expect(pending).toBeInstanceOf(PendingAccount);
    const events = pending.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("account.created");
  });

  it("new は異なる ID の PendingAccount を生成する", () => {
    const pending1 = PendingAccount.new();
    const pending2 = PendingAccount.new();

    expect(pending1.getId()).not.toBe(pending2.getId());
  });
});

describe("PendingAccount.reconstruct", () => {
  it("reconstruct でインスタンスが再構築できる", () => {
    const pending1 = PendingAccount.new();
    const id = pending1.getId();
    pending1.pullEvents(); // イベントを捨てる

    const pending2 = PendingAccount.reconstruct({ id });

    expect(pending2).toBeInstanceOf(PendingAccount);
    expect(pending2.getId()).toBe(id);
  });
});

describe("PendingAccount.activate", () => {
  describe("username バリデーション", () => {
    const validCases = [
      { label: "3文字", username: "abc" },
      { label: "32文字", username: "a".repeat(32) },
      { label: "アンダースコアを含む", username: "user_name" },
      { label: "数字を含む", username: "user123" },
      { label: "通常の username", username: "validuser" },
    ];
    for (const { label, username } of validCases) {
      it(`username が${label}でも Account が作成される`, () => {
        const pending = PendingAccount.new();
        pending.pullEvents();

        const result = pending.activate(username);

        expect(Result.isOk(result)).toBe(true);
        const account = Result.unwrap(result);
        expect(account).toBeInstanceOf(Account);
        expect(account.getUsername()).toBe(username);
      });
    }

    const invalidCases = [
      { label: "空文字", username: "" },
      { label: "2文字", username: "ab" },
      { label: "33文字", username: "a".repeat(33) },
      { label: "記号を含む", username: "user@name" },
      { label: "ハイフンを含む", username: "user-name" },
      { label: "スペースを含む", username: "user name" },
    ];
    for (const { label, username } of invalidCases) {
      it(`username が${label}の場合はエラーになる`, () => {
        const pending = PendingAccount.new();
        pending.pullEvents();

        const result = pending.activate(username);

        expect(Result.isErr(result)).toBe(true);
      });
    }
  });

  it("activate 時に account.created と account.activated イベントが含まれる", () => {
    const pending = PendingAccount.new();

    const result = pending.activate("testuser");
    const account = Result.unwrap(result);
    const events = account.pullEvents();

    expect(events).toHaveLength(2);
    expect(events[0].eventName).toBe("account.created");
    expect(events[1].eventName).toBe("account.activated");
  });

  it("activate で作成された Account のニックネームと bio はデフォルト値", () => {
    const pending = PendingAccount.new();
    pending.pullEvents();

    const result = pending.activate("newuser");
    const account = Result.unwrap(result);

    expect(Option.isNone(account.getNickname())).toBe(true);
    expect(account.getBio()).toBe("");
  });
});

describe("PendingAccount.pullEvents", () => {
  it("pullEvents は破壊的取り出しで、2回目は空配列", () => {
    const pending = PendingAccount.new();

    expect(pending.pullEvents().length).toBeGreaterThan(0);
    expect(pending.pullEvents()).toHaveLength(0);
  });
});

describe("PendingAccount.getId", () => {
  it("getId は PendingAccount の ID を返す", () => {
    const pending = PendingAccount.new();
    const id = pending.getId();

    expect(id).toBeDefined();
    expect(typeof id).toBe("string");
  });
});
