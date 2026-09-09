import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it, vi } from "vitest";
import type { AccountId, AvatarId } from "./account.js";
import { Account } from "./account.js";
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

const ACCOUNT_ID = testIdGenerator.encodeWithBase32<Account>();
const ACTOR = ACCOUNT_ID as unknown as AccountId;
const OTHER_ACTOR =
  testIdGenerator.encodeWithBase32() as unknown as AccountId;
const AVATAR_ID =
  testIdGenerator.encodeWithBase32<"Avatar">() as unknown as AvatarId;
const AVATAR_ID_2 =
  testIdGenerator.encodeWithBase32<"Avatar">() as unknown as AvatarId;

function makeAccount(
  overrides: { accountName?: string; nickname?: string; bio?: string } = {},
): Account {
  return Account.reconstruct({
    id: ACCOUNT_ID,
    authId: "auth-user-id",
    accountName: overrides.accountName ?? "testuser",
    nickname:
      overrides.nickname !== undefined
        ? Option.some(overrides.nickname)
        : Option.none(),
    avatarId: Option.none(),
    bio: overrides.bio ?? "",
  });
}

describe("Account.deactivate", () => {
  it("deactivate するとアカウントが無効化され deactivated イベントが発行される", () => {
    const account = makeAccount();
    const result = account.deactivate(ACTOR);

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toBeInstanceOf(InactiveAccount);
    const events = account.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("account.deactivated");
  });

  it("deactivated イベントに正しい actor が記録される", () => {
    const account = makeAccount();
    account.deactivate(ACTOR);
    const [event] = account.pullEvents();

    expect(event.actor).toBe(ACTOR);
    expect(event.target).toBe(ACCOUNT_ID);
  });

  it("deactivate は InactiveAccount を返す", () => {
    const account = makeAccount();
    const inactiveAccount = Result.unwrap(account.deactivate(ACTOR));

    expect(inactiveAccount).toBeInstanceOf(InactiveAccount);
    expect(inactiveAccount.getId()).toBe(ACCOUNT_ID);
    expect(inactiveAccount.getUsername()).toBe("testuser");
  });

  it("deactivate 時にアカウント情報が正しく保持される", () => {
    const account = makeAccount({
      accountName: "myname",
      nickname: "My Name",
      bio: "Hello world",
    });
    const inactiveAccount = Result.unwrap(account.deactivate(ACTOR));

    expect(inactiveAccount.getUsername()).toBe("myname");
    expect(inactiveAccount.getNickname()).toEqual(Option.some("My Name"));
    expect(inactiveAccount.getBio()).toBe("Hello world");
  });

  it("本人以外の actor ではエラーになりイベントも発行されない", () => {
    const account = makeAccount();
    const result = account.deactivate(OTHER_ACTOR);

    expect(Result.isErr(result)).toBe(true);
    expect(account.pullEvents()).toHaveLength(0);
  });
});

describe("Account.setAvatar", () => {
  it("アバターを設定すると avatar.set イベントが発行される", () => {
    const account = makeAccount();
    const result = account.setAvatar(ACTOR, AVATAR_ID);

    expect(Result.isOk(result)).toBe(true);
    expect(account.getAvatarId()).toEqual(Option.some(AVATAR_ID));
    const events = account.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("account.avatar.set");
  });

  it("既存のアバターを変更すると avatar.changed イベントが発行される", () => {
    const account = Account.reconstruct({
      id: ACCOUNT_ID,
      authId: "auth-user-id",
      accountName: "testuser",
      nickname: Option.none(),
      avatarId: Option.some(AVATAR_ID),
      bio: "",
    });

    const result = account.setAvatar(ACTOR, AVATAR_ID_2);
    expect(Result.isOk(result)).toBe(true);
    expect(account.getAvatarId()).toEqual(Option.some(AVATAR_ID_2));
    const events = account.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("account.avatar.changed");
  });

  it("本人以外の actor ではエラーになりアバターもイベントも変更されない", () => {
    const account = makeAccount();
    const result = account.setAvatar(OTHER_ACTOR, AVATAR_ID);

    expect(Result.isErr(result)).toBe(true);
    expect(account.getAvatarId()).toEqual(Option.none());
    expect(account.pullEvents()).toHaveLength(0);
  });
});

describe("Account.unsetAvatar", () => {
  it("アバターを解除すると avatar.unset イベントが発行される", () => {
    const account = Account.reconstruct({
      id: ACCOUNT_ID,
      authId: "auth-user-id",
      accountName: "testuser",
      nickname: Option.none(),
      avatarId: Option.some(AVATAR_ID),
      bio: "",
    });

    const result = account.unsetAvatar(ACTOR);

    expect(Result.isOk(result)).toBe(true);
    expect(account.getAvatarId()).toEqual(Option.none());
    const events = account.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("account.avatar.unset");
  });

  it("本人以外の actor ではエラーになりアバターもイベントも変更されない", () => {
    const account = Account.reconstruct({
      id: ACCOUNT_ID,
      authId: "auth-user-id",
      accountName: "testuser",
      nickname: Option.none(),
      avatarId: Option.some(AVATAR_ID),
      bio: "",
    });

    const result = account.unsetAvatar(OTHER_ACTOR);

    expect(Result.isErr(result)).toBe(true);
    expect(account.getAvatarId()).toEqual(Option.some(AVATAR_ID));
    expect(account.pullEvents()).toHaveLength(0);
  });
});

describe("Account.changeProfileBio", () => {
  describe("bio バリデーション", () => {
    const validCases = [
      { label: "空文字", bio: "" },
      { label: "256文字", bio: "a".repeat(256) },
      { label: "通常のテキスト", bio: "Hello, world!" },
      { label: "日本語", bio: "こんにちは" },
      { label: "改行を含む", bio: "1行目\n2行目\n3行目" },
    ];
    for (const { label, bio } of validCases) {
      it(`bio が${label}の場合は変更され profile.bio.changed イベントが発行される`, () => {
        const account = makeAccount();
        const result = account.changeProfileBio(ACTOR, bio);

        expect(Result.isOk(result)).toBe(true);
        const events = account.pullEvents();
        expect(events).toHaveLength(1);
        expect(events[0].eventName).toBe("account.profile.bio.changed");
      });
    }

    const invalidCases = [{ label: "257文字", bio: "a".repeat(257) }];
    for (const { label, bio } of invalidCases) {
      it(`bio が${label}の場合はエラーになりイベントも発行されない`, () => {
        const account = makeAccount();
        const result = account.changeProfileBio(ACTOR, bio);

        expect(Result.isErr(result)).toBe(true);
        expect(account.pullEvents()).toHaveLength(0);
      });
    }
  });

  it("本人以外の actor ではエラーになり bio もイベントも変更されない", () => {
    const account = makeAccount({ bio: "元のbio" });
    const result = account.changeProfileBio(OTHER_ACTOR, "新しいbio");

    expect(Result.isErr(result)).toBe(true);
    expect(account.getBio()).toBe("元のbio");
    expect(account.pullEvents()).toHaveLength(0);
  });
});

describe("Account.changeNickname", () => {
  describe("nickname バリデーション", () => {
    const validCases = [
      { label: "1文字", nickname: "a" },
      { label: "32文字", nickname: "a".repeat(32) },
      { label: "通常のテキスト", nickname: "Hello, world!" },
      { label: "日本語", nickname: "こんにちは" },
    ];
    for (const { label, nickname } of validCases) {
      it(`nickname が${label}の場合は変更され nickname.changed イベントが発行される`, () => {
        const account = makeAccount();
        const result = account.changeNickname(ACTOR, nickname);

        expect(Result.isOk(result)).toBe(true);
        expect(account.getNickname()).toEqual(Option.some(nickname));
        const events = account.pullEvents();
        expect(events).toHaveLength(1);
        expect(events[0].eventName).toBe("account.nickname.changed");
      });
    }

    const invalidCases = [
      { label: "空文字", nickname: "" },
      { label: "33文字", nickname: "a".repeat(33) },
    ];
    for (const { label, nickname } of invalidCases) {
      it(`nickname が${label}の場合はエラーになりイベントも発行されない`, () => {
        const account = makeAccount();
        const result = account.changeNickname(ACTOR, nickname);

        expect(Result.isErr(result)).toBe(true);
        expect(account.pullEvents()).toHaveLength(0);
      });
    }
  });

  it("本人以外の actor ではエラーになり nickname もイベントも変更されない", () => {
    const account = makeAccount();
    const result = account.changeNickname(OTHER_ACTOR, "newnickname");

    expect(Result.isErr(result)).toBe(true);
    expect(account.getNickname()).toEqual(Option.none());
    expect(account.pullEvents()).toHaveLength(0);
  });
});

describe("Account.pullEvents", () => {
  it("pullEvents は破壊的取り出しで、2回目は空配列", () => {
    const account = makeAccount();
    account.deactivate(ACTOR);
    expect(account.pullEvents().length).toBeGreaterThan(0);
    expect(account.pullEvents()).toHaveLength(0);
  });
});
