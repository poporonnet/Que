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

    getChannels: vi.fn(),
    postChannel: vi.fn(),
    updateChannelName: vi.fn(),
    updateChannelTopic: vi.fn(),
    postArchiveChannel: vi.fn(),
    postUnarchiveChannel: vi.fn(),
    updateParentChannel: vi.fn(),

    getMessages: vi.fn(),
    createMessage: vi.fn(),
    deleteMessage: vi.fn(),
    editMessage: vi.fn(),
  }) as const satisfies MockedObject<Api>;
