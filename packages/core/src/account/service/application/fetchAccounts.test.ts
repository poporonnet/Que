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
import { InactiveAccount } from "#/account/model/inactiveAccount.js";
import type {
  AccountRepository,
  InactiveAccountRepository,
} from "#/account/model/repository/account.js";
import { FetchAccountsService } from "./fetchAccounts.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const accountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} satisfies MockedObject<AccountRepository>;

const inactiveAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} satisfies MockedObject<InactiveAccountRepository>;

const createService = () =>
  new FetchAccountsService(accountRepository, inactiveAccountRepository);

describe("FetchAccountsService", () => {
  beforeEach(() => vi.resetAllMocks());

  it("active と inactive のアカウントをそれぞれ取得する", async () => {
    const active = Account.reconstruct({
      id: idGenerator.encodeWithBase32<Account>(),
      authId: "active-auth",
      accountName: "activeuser",
      nickname: Option.some("Active"),
      avatarId: Option.none(),
      bio: "",
    });
    const inactive = InactiveAccount.new({
      id: idGenerator.encodeWithBase32<InactiveAccount>(),
      authId: "inactive-auth",
      accountName: "inactiveuser",
      nickname: Option.none(),
      avatarId: Option.none(),
      bio: "",
    });
    accountRepository.findAll.mockResolvedValue(Result.ok([active]));
    inactiveAccountRepository.findAll.mockResolvedValue(Result.ok([inactive]));

    const result = await createService().handle();

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toEqual({
      active: [active],
      inactive: [inactive],
    });
    expect(accountRepository.findAll).toHaveBeenCalledOnce();
    expect(inactiveAccountRepository.findAll).toHaveBeenCalledOnce();
  });

  it("アカウントが存在しない場合は空の一覧を返す", async () => {
    accountRepository.findAll.mockResolvedValue(Result.ok([]));
    inactiveAccountRepository.findAll.mockResolvedValue(Result.ok([]));

    const result = await createService().handle();

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toEqual({ active: [], inactive: [] });
  });

  it("active の取得に失敗した場合はそのエラーを返す", async () => {
    const error = new Error("active fetch failed");
    accountRepository.findAll.mockResolvedValue(Result.err(error));

    const result = await createService().handle();

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result)).toBe(error);
    expect(inactiveAccountRepository.findAll).not.toHaveBeenCalled();
  });

  it("inactive の取得に失敗した場合はそのエラーを返す", async () => {
    const error = new Error("inactive fetch failed");
    accountRepository.findAll.mockResolvedValue(Result.ok([]));
    inactiveAccountRepository.findAll.mockResolvedValue(Result.err(error));

    const result = await createService().handle();

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result)).toBe(error);
  });
});
