import { describe, expect, it } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { updateNicknameFactory } from "./updateNickname";

const api = createApiMock();

describe("updateNicknameQuery", () => {
  it("ニックネームを変更できる", async () => {
    const query = updateNicknameFactory(api);
    api.updateNickname.mockImplementation(async ({ nickname }) => ({
      nickname,
    }));

    const res = await query({
      data: { nickname: "ぽぽるふぃん" },
    });

    expect(api.updateNickname).toHaveBeenCalledWith({
      nickname: "ぽぽるふぃん",
    });
    expect(res).toEqual({ nickname: "ぽぽるふぃん" });
  });

  it("APIが失敗した場合はエラーになる", async () => {
    const query = updateNicknameFactory(api);
    api.updateNickname.mockRejectedValue(new Error("failed"));

    await expect(query({ data: { nickname: "ぽぽるふぃん" } })).rejects.toThrow(
      "failed",
    );
  });
});
