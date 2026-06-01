import { type MockedObject, vi } from "vitest";
import type { Api } from "#/api";

export const createApiMock = () =>
  ({
    getAccounts: vi.fn(),
    getAccount: vi.fn(),
    getAccountsOnlineStatus: vi.fn(),
    updateNickname: vi.fn(),
    updateBio: vi.fn(),
    activateAccount: vi.fn(),
  }) as const satisfies MockedObject<Api>;
