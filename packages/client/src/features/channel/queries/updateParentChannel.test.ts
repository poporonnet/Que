import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { updateParentChannelFactory } from "./updateParentChannel";

const api = createApiMock();

describe("updateParentChannelQuery", () => {
  beforeEach(() => vi.clearAllMocks());

  it("親チャンネルを変更できる", async () => {
    const query = updateParentChannelFactory(api);
    api.updateParentChannel.mockResolvedValue({});

    await query({
      data: { id: "AAAA33884572", parentId: "AAAA33884568" },
    });

    expect(api.updateParentChannel).toHaveBeenCalledWith({
      id: "AAAA33884572",
      parentId: "AAAA33884568",
    });
  });

  it("ルートに移動できる", async () => {
    const query = updateParentChannelFactory(api);
    api.updateParentChannel.mockResolvedValue({});

    await query({
      data: { id: "AAAA33884572", parentId: null },
    });

    expect(api.updateParentChannel).toHaveBeenCalledWith({
      id: "AAAA33884572",
      parentId: null,
    });
  });

  it("APIが失敗した場合はエラーになる", async () => {
    const query = updateParentChannelFactory(api);
    api.updateParentChannel.mockRejectedValue(new Error("failed"));

    await expect(
      query({
        data: { id: "AAAA33884572", parentId: null },
      }),
    ).rejects.toThrow("failed");
  });
});
