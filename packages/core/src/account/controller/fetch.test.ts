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
import { FetchActiveAccountService } from "#/account/service/application/fetchActive.js";
import { FetchInactiveAccountService } from "#/account/service/application/fetchInactive.js";
import { FetchAccountController } from "./fetch.js";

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

const createAccount = (
  accountId: AccountId,
  overrides: { nickname?: string } = {},
) =>
  Account.reconstruct({
    id: accountId,
    authId: "auth-user-id",
    accountName: "testuser",
    nickname:
      overrides.nickname !== undefined
        ? Option.some(overrides.nickname)
        : Option.none(),
    avatarId: Option.none(),
    bio: "Hello, world",
  });

const createInactiveAccount = (
  accountId: AccountId,
  overrides: { nickname?: string } = {},
) =>
  InactiveAccount.new({
    // Note: AccountIdはInactiveAccountIdのサブタイプなのでunknownを通してキャストする
    id: accountId as unknown as InactiveAccountId,
    authId: "auth-user-id",
    accountName: "testuser",
    nickname:
      overrides.nickname !== undefined
        ? Option.some(overrides.nickname)
        : Option.none(),
    avatarId: Option.none(),
    bio: "Hello, world",
  });

const createController = () =>
  new FetchAccountController(
    new FetchActiveAccountService(mockedAccountRepository),
    new FetchInactiveAccountService(mockedInactiveAccountRepository),
  );

describe("FetchAccountController", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("handle", () => {
    it("アクティブなアカウントを取得できる", async () => {
      const accountId = createAccountId();
      const account = createAccount(accountId, { nickname: "Que" });
      const controller = createController();

      mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

      const result = await controller.handle({ accountId });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toEqual({
        id: accountId,
        name: "testuser",
        nickname: "Que",
        bio: "Hello, world",
        active: true,
      });
      expect(mockedInactiveAccountRepository.findById).not.toHaveBeenCalled();
    });

    it("ニックネームがないアクティブなアカウントはユーザー名をニックネームにする", async () => {
      const accountId = createAccountId();
      const account = createAccount(accountId);
      const controller = createController();

      mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

      const result = await controller.handle({ accountId });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result).nickname).toBe("testuser");
    });

    it("無効化済みアカウントを取得できる", async () => {
      const accountId = createAccountId();
      const inactiveAccount = createInactiveAccount(accountId, {
        nickname: "Que",
      });
      const controller = createController();

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.ok(inactiveAccount),
      );

      const result = await controller.handle({ accountId });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toEqual({
        id: accountId,
        name: "testuser",
        nickname: "Que",
        bio: "Hello, world",
        active: false,
      });
      expect(mockedAccountRepository.findById).toHaveBeenCalledWith(accountId);
      expect(mockedInactiveAccountRepository.findById).toHaveBeenCalledWith(
        accountId,
      );
    });

    it("ニックネームがない無効化済みアカウントはユーザー名をニックネームにする", async () => {
      const accountId = createAccountId();
      const inactiveAccount = createInactiveAccount(accountId);
      const controller = createController();

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.ok(inactiveAccount),
      );

      const result = await controller.handle({ accountId });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result).nickname).toBe("testuser");
      expect(Result.unwrap(result).active).toBe(false);
    });

    it("どちらにも存在しない場合はエラーを返す", async () => {
      const accountId = createAccountId();
      const controller = createController();

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("Account not found")),
      );
      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("InactiveAccount not found")),
      );

      const result = await controller.handle({ accountId });

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result).message).toBe("Account not found");
    });
  });
});
