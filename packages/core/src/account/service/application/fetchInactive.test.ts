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
import { InactiveAccount } from "#/account/model/inactiveAccount.js";
import type { InactiveAccountRepository } from "#/account/model/repository/account.js";
import { FetchInactiveAccountService } from "./fetchInactive.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const mockedInactiveAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<InactiveAccountRepository>;

const createInactiveAccount = () =>
  InactiveAccount.new({
    id: idGenerator.encodeWithBase32<InactiveAccount>(),
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

describe("FetchInactiveAccountService", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("fetchSingleInactiveAccount", () => {
    it("IDで無効化済みアカウントを取得できる", async () => {
      const inactiveAccount = createInactiveAccount();
      const service = new FetchInactiveAccountService(
        mockedInactiveAccountRepository,
      );

      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.ok(inactiveAccount),
      );

      const result = await service.fetchSingleInactiveAccount({
        inactiveAccountId: inactiveAccount.getId(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(inactiveAccount);
      expect(mockedInactiveAccountRepository.findById).toHaveBeenCalledWith(
        inactiveAccount.getId(),
      );
    });

    it("無効化済みアカウントが存在しない場合はエラーを返す", async () => {
      const inactiveAccountId = idGenerator.encodeWithBase32<InactiveAccount>();
      const service = new FetchInactiveAccountService(
        mockedInactiveAccountRepository,
      );
      const notFound = new Error("not found");

      mockedInactiveAccountRepository.findById.mockResolvedValue(
        Result.err(notFound),
      );

      const result = await service.fetchSingleInactiveAccount({
        inactiveAccountId,
      });

      expect(Result.isErr(result)).toBe(true);
      expect(Result.unwrapErr(result)).toBe(notFound);
    });
  });
});
