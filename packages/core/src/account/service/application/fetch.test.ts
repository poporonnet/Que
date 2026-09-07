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

const createAccount = () =>
  Account.reconstruct({
    id: idGenerator.encodeWithBase32<Account>(),
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

describe("FetchAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("fetchSingleAccount", () => {
    it("IDでアカウントを取得できる", async () => {
      const account = createAccount();
      const service = new FetchAccountService(mockedAccountRepository);

      mockedAccountRepository.findById.mockResolvedValue(Result.ok(account));

      const result = await service.fetchSingleAccount({
        accountId: account.getId(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(account);
      expect(mockedAccountRepository.findById).toHaveBeenCalledWith(
        account.getId(),
      );
    });

    it("アカウントが存在しない場合はエラーを返す", async () => {
      const service = new FetchAccountService(mockedAccountRepository);

      mockedAccountRepository.findById.mockResolvedValue(
        Result.err(new Error("not found")),
      );

      const result = await service.fetchSingleAccount({
        accountId: idGenerator.encodeWithBase32<Account>(),
      });

      expect(Result.isErr(result)).toBe(true);
    });
  });
});
