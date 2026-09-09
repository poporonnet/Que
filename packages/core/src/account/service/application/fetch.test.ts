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

const createAccount = () =>
  Account.reconstruct({
    id: idGenerator.encodeWithBase32<Account>(),
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

const createInactiveAccount = () =>
  InactiveAccount.new({
    id: idGenerator.encodeWithBase32<InactiveAccount>(),
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

const createService = () =>
  new FetchAccountService(
    mockedAccountRepository,
    mockedInactiveAccountRepository,
  );

describe("FetchAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("fetchSingleAccount", () => {
    it("IDでアクティブなアカウントを取得できる", async () => {
      const account = createAccount();
      const service = createService();

      mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

      const result = await service.fetchSingleAccount({
        accountId: account.getId(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(account);
      expect(mockedAccountRepository.findById).toHaveBeenCalledWith(
        account.getId(),
      );
      expect(mockedInactiveAccountRepository.findById).not.toHaveBeenCalled();
    });

    it("アクティブなアカウントが無い場合は無効化済みアカウントを取得できる", async () => {
      const inactiveAccount = createInactiveAccount();
      const accountId = inactiveAccount.getId() as unknown as AccountId;
      const service = createService();

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.ok(inactiveAccount),
      );

      const result = await service.fetchSingleAccount({
        accountId,
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(inactiveAccount);
      expect(mockedAccountRepository.findById).toHaveBeenCalledWith(accountId);
      expect(mockedInactiveAccountRepository.findById).toHaveBeenCalledWith(
        inactiveAccount.getId(),
      );
    });

    it("アクティブでも無効化済みでも無い場合はエラーを返す", async () => {
      const accountId = idGenerator.encodeWithBase32<Account>();
      const service = createService();
      const notFound = new Error("not found");

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.err(notFound),
      );

      const result = await service.fetchSingleAccount({
        accountId,
      });

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result)).toBe(notFound);
      expect(mockedInactiveAccountRepository.findById).toHaveBeenCalledWith(
        accountId as unknown as InactiveAccountId,
      );
    });
  });
});
