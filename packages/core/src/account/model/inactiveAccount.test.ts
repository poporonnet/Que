import { Option } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it, vi } from "vitest";
import type { AvatarId } from "./account.js";
import { InactiveAccount } from "./inactiveAccount.js";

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

const ACCOUNT_ID = testIdGenerator.encodeWithBase32<InactiveAccount>();
const AVATAR_ID =
  testIdGenerator.encodeWithBase32<"Avatar">() as unknown as AvatarId;

function makeInactiveAccount(
  overrides: {
    accountName?: string;
    nickname?: string;
    bio?: string;
    avatarId?: AvatarId;
  } = {},
): InactiveAccount {
  return InactiveAccount.new({
    id: ACCOUNT_ID,
    authId: "auth-user-id",
    accountName: overrides.accountName ?? "testuser",
    nickname:
      overrides.nickname !== undefined
        ? Option.some(overrides.nickname)
        : Option.none(),
    avatarId:
      overrides.avatarId !== undefined
        ? Option.some(overrides.avatarId)
        : Option.none(),
    bio: overrides.bio ?? "",
  });
}

describe("InactiveAccount.new", () => {
  it("reconstruct でインスタンスが作成できる", () => {
    const inactiveAccount = makeInactiveAccount();
    expect(inactiveAccount).toBeInstanceOf(InactiveAccount);
  });
});

describe("InactiveAccount.getId", () => {
  it("getId は正しいIDを返す", () => {
    const inactiveAccount = makeInactiveAccount();
    expect(inactiveAccount.getId()).toBe(ACCOUNT_ID);
  });
});

describe("InactiveAccount.getUsername", () => {
  it("getUsername は正しいユーザー名を返す", () => {
    const inactiveAccount = makeInactiveAccount({ accountName: "myusername" });
    expect(inactiveAccount.getUsername()).toBe("myusername");
  });

  it("デフォルトのユーザー名は testuser", () => {
    const inactiveAccount = makeInactiveAccount();
    expect(inactiveAccount.getUsername()).toBe("testuser");
  });
});

describe("InactiveAccount.getNickname", () => {
  it("ニックネームがある場合は Some で返される", () => {
    const inactiveAccount = makeInactiveAccount({ nickname: "My Name" });
    expect(inactiveAccount.getNickname()).toEqual(Option.some("My Name"));
  });

  it("ニックネームがない場合は None で返される", () => {
    const inactiveAccount = makeInactiveAccount();
    expect(inactiveAccount.getNickname()).toEqual(Option.none());
  });
});

describe("InactiveAccount.getAvatarId", () => {
  it("アバターIDがある場合は Some で返される", () => {
    const inactiveAccount = makeInactiveAccount({
      avatarId: AVATAR_ID,
    });
    expect(inactiveAccount.getAvatarId()).toEqual(Option.some(AVATAR_ID));
  });

  it("アバターIDがない場合は None で返される", () => {
    const inactiveAccount = makeInactiveAccount();
    expect(inactiveAccount.getAvatarId()).toEqual(Option.none());
  });
});

describe("InactiveAccount.getBio", () => {
  it("getBio は正しいバイオを返す", () => {
    const inactiveAccount = makeInactiveAccount({
      bio: "Hello, I am inactive",
    });
    expect(inactiveAccount.getBio()).toBe("Hello, I am inactive");
  });

  it("デフォルトのバイオは空文字", () => {
    const inactiveAccount = makeInactiveAccount();
    expect(inactiveAccount.getBio()).toBe("");
  });
});

describe("InactiveAccount データ保持", () => {
  it("すべてのデータが正しく保持される", () => {
    const inactiveAccount = makeInactiveAccount({
      accountName: "john",
      nickname: "John Doe",
      avatarId: AVATAR_ID,
      bio: "I was active",
    });

    expect(inactiveAccount.getId()).toBe(ACCOUNT_ID);
    expect(inactiveAccount.getUsername()).toBe("john");
    expect(inactiveAccount.getNickname()).toEqual(Option.some("John Doe"));
    expect(inactiveAccount.getAvatarId()).toEqual(Option.some(AVATAR_ID));
    expect(inactiveAccount.getBio()).toBe("I was active");
  });
});
