import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { createChannelFactory } from "./createChannel";

const api = createApiMock();

describe("createChannelQuery", () => {
  beforeEach(() => vi.clearAllMocks());

  it("ルートにチャンネルを作成できる", async () => {
    const query = createChannelFactory(api);
    api.createChannel.mockResolvedValue({ id: "AAAA33884568" });

    const res = await query({
      data: { name: "general", topic: "", parentId: null },
    });

    expect(api.createChannel).toHaveBeenCalledWith({
      name: "general",
      topic: "",
      parentId: null,
    });
    expect(res).toEqual({ id: "AAAA33884568" });
  });

  it("親チャンネルを指定して作成できる", async () => {
    const query = createChannelFactory(api);
    api.createChannel.mockResolvedValue({ id: "AAAA33884572" });

    const res = await query({
      data: { name: "meeting", topic: "定例", parentId: "AAAA33884568" },
    });

    expect(api.createChannel).toHaveBeenCalledWith({
      name: "meeting",
      topic: "定例",
      parentId: "AAAA33884568",
    });
    expect(res).toEqual({ id: "AAAA33884572" });
  });
});
