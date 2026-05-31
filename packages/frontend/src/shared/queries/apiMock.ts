import { vi } from "vitest";
import type { Api } from "#/api";

export const createApiMock = () =>
  ({
    getAccounts: vi.fn<Api["getAccounts"]>(),
    getAccount: vi.fn<Api["getAccount"]>(),
    getAccountsOnlineStatus: vi.fn<Api["getAccountsOnlineStatus"]>(),
    updateNickname: vi.fn<Api["updateNickname"]>(),
    updateBio: vi.fn<Api["updateBio"]>(),
    activateAccount: vi.fn<Api["activateAccount"]>(),
  }) satisfies Api;
