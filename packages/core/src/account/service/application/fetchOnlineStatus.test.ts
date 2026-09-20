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
import {
  OnlineStatus,
  type OnlineStatusVariant,
} from "#/account/model/onlineStatus.js";
import type {
  AccountRepository,
  OnlineStatusRepository,
} from "#/account/model/repository/account.js";
import { FetchAccountOnlineStatusService } from "./fetchOnlineStatus.js";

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

const mockedOnlineStatusRepository = {
  findAll: vi.fn(),
} as const satisfies MockedObject<OnlineStatusRepository>;

const statusVariants = [
  "online",
  "idling",
  "offline",
  "hiding",
  "busy",
] as const satisfies OnlineStatusVariant[];

const createAccount = () =>
  Account.reconstruct({
    id: idGenerator.encodeWithBase32<Account>(),
    authId: "auth-user-id",
    accountName: "testuser",
    nickname: Option.none(),
    avatarId: Option.none(),
    bio: "",
  });

const createOnlineStatus = (account: Account, status: OnlineStatusVariant) =>
  OnlineStatus.reconstruct({
    accountId: account.getId(),
    status,
    lastOperatedAt: Option.none(),
  });

const createService = () =>
  new FetchAccountOnlineStatusService(
    mockedAccountRepository,
    mockedOnlineStatusRepository,
  );

describe("FetchAccountOnlineStatusService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("全アカウントのオンライン状態を取得できる", async () => {
    const onlineAccount = createAccount();
    const busyAccount = createAccount();
    const service = createService();

    mockedAccountRepository.findAll.mockResolvedValue(
      Result.ok([onlineAccount, busyAccount]),
    );
    mockedOnlineStatusRepository.findAll.mockResolvedValue(
      Result.ok([
        createOnlineStatus(onlineAccount, "online"),
        createOnlineStatus(busyAccount, "busy"),
      ]),
    );

    const result = await service.handle();

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result).map((status) => status.getStatus())).toEqual([
      "online",
      "busy",
    ]);
  });

  it.each(statusVariants)(
    "status が %s のオンライン状態を取得できる",
    async (status) => {
      const account = createAccount();
      const service = createService();

      mockedAccountRepository.findAll.mockResolvedValue(Result.ok([account]));
      mockedOnlineStatusRepository.findAll.mockResolvedValue(
        Result.ok([createOnlineStatus(account, status)]),
      );

      const result = await service.handle();

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)[0]?.getStatus()).toBe(status);
    },
  );

  it("全てのアカウントがオフラインであれば offline として返す", async () => {
    const accounts = [createAccount(), createAccount()];
    const service = createService();

    mockedAccountRepository.findAll.mockResolvedValue(Result.ok(accounts));
    mockedOnlineStatusRepository.findAll.mockResolvedValue(Result.ok([]));

    const result = await service.handle();

    expect(Result.isOk(result)).toBe(true);
    const statuses = Result.unwrap(result);
    expect(statuses).toHaveLength(2);
    expect(statuses.map((status) => status.getAccountId())).toEqual(
      accounts.map((account) => account.getId()),
    );
    expect(statuses.map((status) => status.getStatus())).toEqual([
      "offline",
      "offline",
    ]);
  });

  it("状態が保存されていないアカウントは offline として返す", async () => {
    const onlineAccount = createAccount();
    const unrecordedAccount = createAccount();
    const service = createService();

    mockedAccountRepository.findAll.mockResolvedValue(
      Result.ok([onlineAccount, unrecordedAccount]),
    );
    mockedOnlineStatusRepository.findAll.mockResolvedValue(
      Result.ok([createOnlineStatus(onlineAccount, "online")]),
    );

    const result = await service.handle();

    expect(Result.isOk(result)).toBe(true);
    expect(
      Result.unwrap(result).map((status) => [
        status.getAccountId(),
        status.getStatus(),
      ]),
    ).toEqual([
      [onlineAccount.getId(), "online"],
      [unrecordedAccount.getId(), "offline"],
    ]);
  });

  it("アカウントが存在しない場合は空配列を返す", async () => {
    const service = createService();

    mockedAccountRepository.findAll.mockResolvedValue(Result.ok([]));
    mockedOnlineStatusRepository.findAll.mockResolvedValue(Result.ok([]));

    const result = await service.handle();

    expect(Result.isOk(result)).toBe(true);
    expect(Result.unwrap(result)).toHaveLength(0);
  });
});
