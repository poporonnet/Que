import { describe, expect, it } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { activateAccountFactory } from "./activateAccount";

const api = createApiMock();

describe("activateAccountQuery", () => {
  it("アカウントを有効化できる", async () => {
    const query = activateAccountFactory(api);
    api.activateAccount.mockImplementation(async ({ name }) => ({
      id: "AAAA33884874",
      name,
    }));
    api.updateNickname.mockImplementation(async ({ nickname }) => ({
      nickname,
    }));

    const res = await query({
      data: { name: "popolphin", nickname: "popo" },
    });

    expect(api.activateAccount).toHaveBeenCalledWith({
      name: "popolphin",
    });
    expect(api.updateNickname).toHaveBeenCalledAfter(api.activateAccount);
    expect(api.updateNickname).toHaveBeenCalledWith({
      nickname: "popo",
    });
    expect(res).toEqual({ id: "AAAA33884874" });
  });

  it("activateAccountが失敗した場合はエラーになる", async () => {
    const query = activateAccountFactory(api);
    api.activateAccount.mockRejectedValue(new Error());

    await expect(
      query({ data: { name: "popolphin", nickname: "popo" } }),
    ).rejects.toThrow();
  });

  it("updateNicknameに失敗してもエラーにならない", async () => {
    const query = activateAccountFactory(api);
    api.activateAccount.mockImplementation(async ({ name }) => ({
      id: "AAAA33884874",
      name,
    }));
    api.updateNickname.mockRejectedValue(new Error());

    await expect(
      query({ data: { name: "popolphin", nickname: "popo" } }),
    ).resolves.toEqual({ id: "AAAA33884874" });
  });
});
