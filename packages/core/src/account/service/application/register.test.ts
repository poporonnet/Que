import { Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedObject,
  vi,
} from "vitest";
import { PendingAccount } from "#/account/model/pendingAccount.js";
import type { PendingAccountRepository } from "#/account/model/repository/account.js";
import { RegisterAccountService } from "./register.js";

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

const mockedPendingAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<PendingAccountRepository>;

describe("RegisterAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("仮アカウントを登録できる", async () => {
    const service = new RegisterAccountService(
      idGenerator,
      mockedPendingAccountRepository,
    );

    mockedPendingAccountRepository.save.mockImplementation(
      (pendingAccount: PendingAccount) =>
        Promise.resolve(Result.ok(pendingAccount)),
    );

    const result = await service.handle("auth-user-id");

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toBeInstanceOf(PendingAccount);
  });

  it("PendingAccount が保存される", async () => {
    const service = new RegisterAccountService(
      idGenerator,
      mockedPendingAccountRepository,
    );

    mockedPendingAccountRepository.save.mockImplementation(
      (pendingAccount: PendingAccount) =>
        Promise.resolve(Result.ok(pendingAccount)),
    );

    await service.handle("auth-user-id");

    expect(mockedPendingAccountRepository.save).toHaveBeenCalledOnce();
  });

  it("PendingAccount の保存に失敗した場合はエラーになる", async () => {
    const service = new RegisterAccountService(
      idGenerator,
      mockedPendingAccountRepository,
    );

    mockedPendingAccountRepository.save.mockResolvedValue(
      Result.err(new Error("DB error")),
    );

    const result = await service.handle("auth-user-id");

    expect(Result.isErr(result)).toBe(true);
  });
});
