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
import { Account } from "#/account/model/account.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import { FetchActiveAccountService } from "./fetchActive.js";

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

const createAccount = () =>
  Account.reconstruct({
    id: idGenerator.encodeWithBase32<Account>(),
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

describe("FetchActiveAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("fetchActiveAccount", () => {
    it("IDでアクティブなアカウントを取得できる", async () => {
      const account = createAccount();
      const service = new FetchActiveAccountService(mockedAccountRepository);

      mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

      const result = await service.fetchActiveAccount({
        accountId: account.getId(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(account);
      expect(mockedAccountRepository.findById).toHaveBeenCalledWith(
        account.getId(),
      );
    });

    it("アカウントが存在しない場合はエラーを返す", async () => {
      const accountId = idGenerator.encodeWithBase32<Account>();
      const service = new FetchActiveAccountService(mockedAccountRepository);
      const notFound = new Error("not found");

      mockedAccountRepository.findById.mockResolvedValue(Result.err(notFound));

      const result = await service.fetchActiveAccount({
        accountId,
      });

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result)).toBe(notFound);
    });
  });
});
