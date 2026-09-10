import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedObject,
  vi,
} from "vitest";
import { Account, type AccountId } from "#/account/model/account.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import { EditBioService } from "./editBio.js";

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

const ACCOUNT_ID = idGenerator.encodeWithBase32<Account>();
const ACTOR = ACCOUNT_ID as unknown as AccountId;
const OTHER_ACTOR = idGenerator.encodeWithBase32() as unknown as AccountId;

const mockedAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<AccountRepository>;

function makeAccount(bio = "元のbio"): Account {
  return Account.reconstruct({
    id: ACCOUNT_ID,
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio,
  });
}

describe("EditBioService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("bio を編集できる", async () => {
    const account = makeAccount("編集前のbio");
    const service = new EditBioService(mockedAccountRepository);

    mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));
    mockedAccountRepository.save.mockImplementation((a: Account) =>
      Promise.resolve(Result.ok(a)),
    );

    const result = await service.handle(ACTOR, "編集後のbio");

    expect(Result.isOk(result)).toBe(true);
    const savedAccount = Result.unwrap(result);
    expect(savedAccount.getBio()).toBe("編集後のbio");
    expect(mockedAccountRepository.save).toHaveBeenCalledOnce();
  });

  it("存在しないアカウントの場合はエラーを返す", async () => {
    const service = new EditBioService(mockedAccountRepository);

    mockedAccountRepository.findById.mockResolvedValue(
      Result.err(new Error("Account not found")),
    );

    const result = await service.handle(ACTOR, "編集後のbio");

    expect(Result.isErr(result)).toBe(true);
    expect(mockedAccountRepository.save).not.toHaveBeenCalled();
  });

  it("無効な bio (257文字以上) の場合はエラーを返し、保存されない", async () => {
    const account = makeAccount();
    const service = new EditBioService(mockedAccountRepository);

    mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

    const result = await service.handle(ACTOR, "a".repeat(257));

    expect(Result.isErr(result)).toBe(true);
    expect(mockedAccountRepository.save).not.toHaveBeenCalled();
  });

  it("保存に失敗した場合はエラーを返す", async () => {
    const account = makeAccount();
    const service = new EditBioService(mockedAccountRepository);

    mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));
    mockedAccountRepository.save.mockResolvedValue(
      Result.err(new Error("DB error")),
    );

    const result = await service.handle(ACTOR, "編集後のbio");

    expect(Result.isErr(result)).toBe(true);
  });

  it("本人以外のアカウントは編集できず、保存されない", async () => {
    const account = makeAccount();
    const service = new EditBioService(mockedAccountRepository);

    mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

    const result = await service.handle(OTHER_ACTOR, "編集後のbio");

    expect(Result.isErr(result)).toBe(true);
    expect(account.getBio()).toBe("元のbio");
    expect(mockedAccountRepository.save).not.toHaveBeenCalled();
  });
});
