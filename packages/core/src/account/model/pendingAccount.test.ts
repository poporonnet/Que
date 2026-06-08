import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it, vi } from "vitest";
import { Account } from "./account.js";
import { PendingAccount, type PendingAccountId } from "./pendingAccount.js";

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

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const newId = (): PendingAccountId =>
  idGenerator.encodeWithBase32<PendingAccount>();

describe("PendingAccount.new", () => {
  it("new でインスタンスが作成され account.created イベントが発火される", () => {
    const pending = PendingAccount.new(newId(), "auth-user-id");

    expect(pending).toBeInstanceOf(PendingAccount);
    const events = pending.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("account.created");
  });

  it("渡した ID が PendingAccount の ID になる", () => {
    const id = newId();
    const pending = PendingAccount.new(id, "auth-user-id");

    expect(pending.getId()).toBe(id);
  });
});

describe("PendingAccount.reconstruct", () => {
  it("reconstruct でインスタンスが再構築できる", () => {
    const id = newId();
    const pending1 = PendingAccount.new(id, "auth-user-id");
    pending1.pullEvents(); // イベントを捨てる

    const pending2 = PendingAccount.reconstruct({ id, authId: "auth-user-id" });

    expect(pending2).toBeInstanceOf(PendingAccount);
    expect(pending2.getId()).toBe(id);
  });
});

describe("PendingAccount.activate", () => {
  describe("accountName バリデーション", () => {
    const validCases = [
      { label: "3文字", accountName: "abc" },
      { label: "32文字", accountName: "a".repeat(32) },
      { label: "アンダースコアを含む", accountName: "user_name" },
      { label: "数字を含む", accountName: "user123" },
      { label: "通常", accountName: "validuser" },
    ];
    for (const { label, accountName } of validCases) {
      it(`accountName が${label}でも Account が作成される`, () => {
        const pending = PendingAccount.new(newId(), "auth-user-id");
        pending.pullEvents();

        const result = pending.activate(accountName);

        expect(Result.isOk(result)).toBe(true);
        const account = Result.unwrap(result);
        expect(account).toBeInstanceOf(Account);
        expect(account.getUsername()).toBe(accountName);
      });
    }

    const invalidCases = [
      { label: "空文字", accountName: "" },
      { label: "2文字", accountName: "ab" },
      { label: "33文字", accountName: "a".repeat(33) },
      { label: "記号を含む", accountName: "user@name" },
      { label: "ハイフンを含む", accountName: "user-name" },
      { label: "スペースを含む", accountName: "user name" },
    ];
    for (const { label, accountName } of invalidCases) {
      it(`accountName が${label}の場合はエラーになる`, () => {
        const pending = PendingAccount.new(newId(), "auth-user-id");
        pending.pullEvents();

        const result = pending.activate(accountName);

        expect(Result.isErr(result)).toBe(true);
      });
    }
  });

  it("activate 時に account.created と account.activated イベントが含まれる", () => {
    const pending = PendingAccount.new(newId(), "auth-user-id");

    const result = pending.activate("testuser");
    const account = Result.unwrap(result);
    const events = account.pullEvents();

    expect(events).toHaveLength(2);
    expect(events[0].eventName).toBe("account.created");
    expect(events[1].eventName).toBe("account.activated");
  });

  it("activate で作成された Account のニックネームと bio はデフォルト値", () => {
    const pending = PendingAccount.new(newId(), "auth-user-id");
    pending.pullEvents();

    const result = pending.activate("newuser");
    const account = Result.unwrap(result);

    expect(Option.isNone(account.getNickname())).toBe(true);
    expect(account.getBio()).toBe("");
  });
});

describe("PendingAccount.pullEvents", () => {
  it("pullEvents は破壊的取り出しで、2回目は空配列", () => {
    const pending = PendingAccount.new(newId(), "auth-user-id");

    expect(pending.pullEvents().length).toBeGreaterThan(0);
    expect(pending.pullEvents()).toHaveLength(0);
  });
});

describe("PendingAccount.getId", () => {
  it("getId は PendingAccount の ID を返す", () => {
    const id = newId();
    const pending = PendingAccount.new(id, "auth-user-id");

    expect(pending.getId()).toBe(id);
    expect(typeof pending.getId()).toBe("string");
  });
});
