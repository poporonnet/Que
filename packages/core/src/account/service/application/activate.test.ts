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
import { Account } from "#/account/model/account.js";
import { PendingAccount } from "#/account/model/pendingAccount.js";
import type {
  AccountRepository,
  PendingAccountRepository,
} from "#/account/model/repository/account.js";
import { EnsureAccountNameUniqueDomainService } from "#/account/service/domain/ensureAccountNameUnique.js";
import { ActivateAccountService } from "./activate.js";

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

const mockedAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<AccountRepository>;

const ensureAccountNameUnique = new EnsureAccountNameUniqueDomainService(
  mockedAccountRepository,
);

describe("ActivateAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("仮アカウントをアクティブなアカウントに変換できる", async () => {
    const pendingAccountId = idGenerator.encodeWithBase32<PendingAccount>();
    const pendingAccount = PendingAccount.new(pendingAccountId, "auth-user-id");
    const service = new ActivateAccountService(
      mockedPendingAccountRepository,
      mockedAccountRepository,
      ensureAccountNameUnique,
    );

    mockedPendingAccountRepository.findById.mockResolvedValue(
      Result.ok(pendingAccount),
    );
    mockedPendingAccountRepository.delete.mockResolvedValue(
      Result.ok(undefined),
    );
    mockedAccountRepository.findByName.mockResolvedValue(
      Result.err(new Error("Account not found")),
    );
    mockedAccountRepository.save.mockImplementation((account: Account) =>
      Promise.resolve(Result.ok(account)),
    );

    const result = await service.handle(pendingAccount.getId(), "newuser");

    expect(Result.isOk(result)).toBe(true);
    const account = Result.unwrap(result);
    expect(account).toBeInstanceOf(Account);
    expect(account.getUsername()).toBe("newuser");
    expect(mockedPendingAccountRepository.delete).toHaveBeenCalledOnce();
    expect(mockedAccountRepository.save).toHaveBeenCalledOnce();
  });

  it("存在しない仮アカウントの場合はエラーを返す", async () => {
    const pendingAccountId = idGenerator.encodeWithBase32<PendingAccount>();
    const service = new ActivateAccountService(
      mockedPendingAccountRepository,
      mockedAccountRepository,
      ensureAccountNameUnique,
    );

    mockedPendingAccountRepository.findById.mockResolvedValue(
      Result.err(new Error("PendingAccount not found")),
    );

    const result = await service.handle(pendingAccountId, "newuser");

    expect(Result.isErr(result)).toBe(true);
    expect(mockedPendingAccountRepository.delete).not.toHaveBeenCalled();
    expect(mockedAccountRepository.save).not.toHaveBeenCalled();
  });

  it("すでに使用されているアカウント名の場合はエラーを返す", async () => {
    const pendingAccountId = idGenerator.encodeWithBase32<PendingAccount>();
    const pendingAccount = PendingAccount.new(pendingAccountId, "auth-user-id");
    const service = new ActivateAccountService(
      mockedPendingAccountRepository,
      mockedAccountRepository,
      ensureAccountNameUnique,
    );

    mockedPendingAccountRepository.findById.mockResolvedValue(
      Result.ok(pendingAccount),
    );
    mockedAccountRepository.findByName.mockResolvedValue(
      Result.ok({} as Account),
    );

    const result = await service.handle(pendingAccount.getId(), "takenuser");

    expect(Result.isErr(result)).toBe(true);
    expect(mockedPendingAccountRepository.delete).not.toHaveBeenCalled();
    expect(mockedAccountRepository.save).not.toHaveBeenCalled();
  });

  it("無効なアカウント名の場合はエラーを返す", async () => {
    const pendingAccountId = idGenerator.encodeWithBase32<PendingAccount>();
    const pendingAccount = PendingAccount.new(pendingAccountId, "auth-user-id");
    const service = new ActivateAccountService(
      mockedPendingAccountRepository,
      mockedAccountRepository,
      ensureAccountNameUnique,
    );

    mockedPendingAccountRepository.findById.mockResolvedValue(
      Result.ok(pendingAccount),
    );
    mockedAccountRepository.findByName.mockResolvedValue(
      Result.err(new Error("Account not found")),
    );

    const result = await service.handle(pendingAccount.getId(), "ab");

    expect(Result.isErr(result)).toBe(true);
    expect(mockedPendingAccountRepository.delete).not.toHaveBeenCalled();
    expect(mockedAccountRepository.save).not.toHaveBeenCalled();
  });
});
