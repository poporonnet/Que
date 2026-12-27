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

    const res = await query({
      data: { name: "popolphin" },
    });

    expect(api.activateAccount).toHaveBeenCalledWith({
      name: "popolphin",
    });
    expect(res).toEqual({ id: "AAAA33884874" });
  });

  it("APIが失敗した場合はエラーになる", async () => {
    const query = activateAccountFactory(api);
    api.activateAccount.mockRejectedValue(new Error());

    await expect(query({ data: { name: "popolphin" } })).rejects.toThrow();
  });
});
