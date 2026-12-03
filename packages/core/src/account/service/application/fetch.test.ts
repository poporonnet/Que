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
import {
  InactiveAccount,
  type InactiveAccountId,
} from "#/account/model/inactiveAccount.js";
import type {
  AccountRepository,
  InactiveAccountRepository,
} from "#/account/model/repository/account.js";
import { FetchAccountService } from "./fetch.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const mockedAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<AccountRepository>;

const mockedInactiveAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<InactiveAccountRepository>;

const createAccountId = () => idGenerator.encodeWithBase32<Account>();

const createAccount = (accountId: AccountId) =>
  Account.reconstruct({
    id: accountId,
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "Hello, world",
  });

const createInactiveAccount = (accountId: AccountId) =>
  InactiveAccount.new({
    id: accountId as unknown as InactiveAccountId,
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "Hello, world",
  });

const createService = () =>
  new FetchAccountService(
    mockedAccountRepository,
    mockedInactiveAccountRepository,
  );

describe("FetchAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("fetchAccounts", () => {
    it("アクティブなアカウントと無効化済みアカウントを返す", async () => {
      const activeAccount = createAccount(createAccountId());
      const inactiveAccount = createInactiveAccount(createAccountId());
      const service = createService();

      mockedAccountRepository.findAll.mockResolvedValue(
        Result.ok([activeAccount]),
      );
      mockedInactiveAccountRepository.findAll.mockResolvedValue(
        Result.ok([inactiveAccount]),
      );

      const result = await service.fetchAccounts();

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toEqual([activeAccount, inactiveAccount]);
      expect(mockedAccountRepository.findAll).toHaveBeenCalledOnce();
      expect(mockedInactiveAccountRepository.findAll).toHaveBeenCalledOnce();
    });

    it("どちらも存在しない場合は空配列を返す", async () => {
      const service = createService();

      mockedAccountRepository.findAll.mockResolvedValue(Result.ok([]));
      mockedInactiveAccountRepository.findAll.mockResolvedValue(Result.ok([]));

      const result = await service.fetchAccounts();

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toEqual([]);
    });

    it("アクティブなアカウントの取得に失敗した場合はエラーを返す", async () => {
      const service = createService();

      mockedAccountRepository.findAll.mockResolvedValue(
        Result.err(new Error("failed to fetch accounts")),
      );

      const result = await service.fetchAccounts();

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result).message).toBe("failed to fetch accounts");
      expect(mockedInactiveAccountRepository.findAll).not.toHaveBeenCalled();
    });

    it("無効化済みアカウントの取得に失敗した場合はエラーを返す", async () => {
      const service = createService();

      mockedAccountRepository.findAll.mockResolvedValue(Result.ok([]));
      mockedInactiveAccountRepository.findAll.mockResolvedValue(
        Result.err(new Error("failed to fetch inactive accounts")),
      );

      const result = await service.fetchAccounts();

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result).message).toBe(
        "failed to fetch inactive accounts",
      );
    });
  });

  describe("fetchAccount", () => {
    it("アクティブなアカウントを取得できる", async () => {
      const accountId = createAccountId();
      const account = createAccount(accountId);
      const service = createService();

      mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

      const result = await service.fetchAccount({ accountId });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(account);
      expect(mockedInactiveAccountRepository.findById).not.toHaveBeenCalled();
    });

    it("無効化済みアカウントを取得できる", async () => {
      const accountId = createAccountId();
      const inactiveAccount = createInactiveAccount(accountId);
      const service = createService();

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.ok(inactiveAccount),
      );

      const result = await service.fetchAccount({ accountId });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(inactiveAccount);
      expect(mockedAccountRepository.findById).toHaveBeenCalledWith(accountId);
      expect(mockedInactiveAccountRepository.findById).toHaveBeenCalledWith(
        accountId,
      );
    });

    it("どちらにも存在しない場合はエラーを返す", async () => {
      const accountId = createAccountId();
      const service = createService();

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("InactiveAccount not found")),
      );

      const result = await service.fetchAccount({ accountId });

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result).message).toBe("Account not found");
    });
  });
});
