import { Option } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it } from "vitest";
import type { Account } from "./account.js";
import { OnlineStatus, type OnlineStatusVariant } from "./onlineStatus.js";

const testIdGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const ACCOUNT_ID = testIdGenerator.encodeWithBase32<Account>();

const makeOnlineStatus = (overrides?: {
  status?: OnlineStatusVariant;
  lastOperatedAt?: Date;
}): OnlineStatus => {
  return OnlineStatus.reconstruct({
    accountId: ACCOUNT_ID,
    status: overrides?.status ?? "offline",
    lastOperatedAt:
      overrides?.lastOperatedAt !== undefined
        ? Option.some(overrides.lastOperatedAt)
        : Option.none(),
  });
};

describe("OnlineStatus.reconstruct", () => {
  it("インスタンスが再構築できる", () => {
    const onlineStatus = makeOnlineStatus();

    expect(onlineStatus).toBeInstanceOf(OnlineStatus);
  });

  it("すべてのデータが正しく保存される", () => {
    const lastOperatedAt = new Date();
    const onlineStatus = makeOnlineStatus({
      status: "online",
      lastOperatedAt,
    });

    expect(onlineStatus.getAccountId()).toBe(ACCOUNT_ID);
    expect(onlineStatus.getStatus()).toBe("online");
    expect(onlineStatus.getLastOperatedAt()).toEqual(
      Option.some(lastOperatedAt),
    );
  });
});

describe("OnlineStatus.getAccountId", () => {
  it("accountId を取得できる", () => {
    const onlineStatus = makeOnlineStatus();

    expect(onlineStatus.getAccountId()).toBe(ACCOUNT_ID);
  });
});

describe("OnlineStatus.getStatus", () => {
  it("status を取得できる", () => {
    const onlineStatus = makeOnlineStatus();

    expect(onlineStatus.getStatus()).toBe("offline");
  });
});

describe("OnlineStatus.changeStatus", () => {
  it("status を変更できる", () => {
    const onlineStatus = makeOnlineStatus();

    onlineStatus.changeStatus("online");
    expect(onlineStatus.getStatus()).toBe("online");
  });
});

describe("OnlineStatus.updateLastOperatedAt", () => {
  it("lastOperatedAt を更新できる", () => {
    const onlineStatus = makeOnlineStatus();

    const lastOperatedAt = new Date();
    onlineStatus.updateLastOperatedAt(lastOperatedAt);

    expect(onlineStatus.getLastOperatedAt()).toEqual(
      Option.some(lastOperatedAt),
    );
  });
});
