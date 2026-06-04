import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GetAccountsRes } from "#/api/account";
import { createApiMock } from "#/shared/queries/apiMock";
import { getAccountsFactory } from "./getAccounts";

const api = createApiMock();

describe("getAccountsQuery", () => {
  beforeEach(() => vi.clearAllMocks());

  it("すべてのアカウントを取得できる", async () => {
    const query = getAccountsFactory(api);
    const accounts: GetAccountsRes = [
      { id: "id1", name: "name1", nickname: "nickname1", active: true },
      { id: "id2", name: "name2", nickname: "nickname2", active: true },
      { id: "id3", name: "name3", nickname: "nickname3", active: true },
    ];
    api.getAccounts.mockResolvedValue(accounts);
    api.getAccountsOnlineStatus.mockResolvedValue([]);

    const res = await query();

    expect(res).toHaveLength(3);
    for (const [idx, entry] of res.entries()) {
      expect(entry.id).toBe(accounts[idx].id);
      expect(entry.name).toBe(accounts[idx].name);
      expect(entry.nickname).toBe(accounts[idx].nickname);
      expect(entry.icon).toBe(""); // TODO: icon
      expect(entry.status).toBe("offline");
    }
  });

  it("有効なアカウントのみが含まれる", async () => {
    const query = getAccountsFactory(api);
    api.getAccounts.mockResolvedValue([
      { id: "id1", name: "name1", active: true },
      { id: "id2", name: "name2", active: false },
      { id: "id3", name: "name3", active: true },
    ]);
    api.getAccountsOnlineStatus.mockResolvedValue([]);

    const res = await query();

    expect(res).toHaveLength(2);
    expect(res[0].id).toBe("id1");
    expect(res[1].id).toBe("id3");
  });

  it("オンライン状態が正しく取得できる", async () => {
    const query = getAccountsFactory(api);
    api.getAccounts.mockResolvedValue([
      { id: "id1", name: "name1", active: true },
      { id: "id2", name: "name2", active: true },
      { id: "id3", name: "name3", active: true },
    ]);
    api.getAccountsOnlineStatus.mockResolvedValue([
      { id: "id1", status: "online" },
      { id: "id2", status: "idling" },
    ]);

    const res = await query();

    expect(res).toHaveLength(3);
    expect(res[0]).toMatchObject({ id: "id1", status: "online" });
    expect(res[1]).toMatchObject({ id: "id2", status: "idling" });
    expect(res[2]).toMatchObject({ id: "id3", status: "offline" });
  });
});
