import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import { describe, expect, it } from "vitest";
import { Account, type AccountId } from "./account.js";
import { type AccountAction, AccountPolicy } from "./accountPolicy.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const accountId = idGenerator.encodeWithBase32<Account>();
const otherId = idGenerator.encodeWithBase32() as unknown as AccountId;

const actions = [
  "setAvatar",
  "unsetAvatar",
  "changeProfileBio",
  "changeNickname",
  "deactivate",
] as const satisfies AccountAction[];

const createAccount = () =>
  Account.reconstruct({
    id: accountId,
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

describe("AccountPolicy", () => {
  it.each(actions)("本人は%sできる", (action) => {
    const account = createAccount();
    const result = AccountPolicy.authorize(accountId, action, account);
    expect(Result.isOk(result)).toBe(true);
  });

  it.each(actions)("他人は%sできない", (action) => {
    const account = createAccount();
    const result = AccountPolicy.authorize(otherId, action, account);
    expect(Result.isErr(result)).toBe(true);
  });
});
