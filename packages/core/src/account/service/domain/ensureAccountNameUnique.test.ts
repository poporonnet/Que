import { Result } from "@mikuroxina/mini-fn";
import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedObject,
  vi,
} from "vitest";
import type { Account } from "#/account/model/account.js";
import type { AccountRepository } from "#/account/model/repository/account.js";
import { EnsureAccountNameUniqueDomainService } from "./ensureAccountNameUnique.js";

const mockedAccountRepository = {
  save: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAll: vi.fn(),
  delete: vi.fn(),
} as const satisfies MockedObject<AccountRepository>;

describe("EnsureAccountNameUniqueDomainService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("使用されていないアカウント名の場合は成功を返す", async () => {
    const service = new EnsureAccountNameUniqueDomainService(
      mockedAccountRepository,
    );

    mockedAccountRepository.findByName.mockResolvedValue(
      Result.err(new Error("Account not found")),
    );

    const result = await service.handle("uniqueuser");

    expect(Result.isOk(result)).toBe(true);
  });

  it("すでに使用されているアカウント名の場合はエラーを返す", async () => {
    const service = new EnsureAccountNameUniqueDomainService(
      mockedAccountRepository,
    );

    mockedAccountRepository.findByName.mockResolvedValue(
      Result.ok({} as Account),
    );

    const result = await service.handle("takenuser");

    expect(Result.isErr(result)).toBe(true);
  });
});
