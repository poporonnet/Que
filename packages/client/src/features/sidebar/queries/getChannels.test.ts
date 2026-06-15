import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GetChannelsRes } from "#/api/channel";
import { createApiMock } from "#/shared/queries/apiMock";
import { getChannelsFactory } from "./getChannels";

const api = createApiMock();

describe("getChannelsQuery", () => {
  beforeEach(() => vi.clearAllMocks());

  it("チャンネル一覧を取得できる", async () => {
    const query = getChannelsFactory(api);
    const channels: GetChannelsRes = [
      {
        id: "AAAA33884568",
        name: "general",
        topic: "",
        archived: false,
        children: [
          {
            id: "AAAA33884572",
            name: "meeting",
            topic: "",
            archived: false,
          },
        ],
      },
      {
        id: "AAAA33884570",
        name: "project",
        topic: "",
        archived: false,
        children: [
          {
            id: "AAAA33884583",
            name: "meeting",
            topic: "",
            archived: false,
          },
        ],
      },
    ];
    api.getChannels.mockResolvedValue(channels);

    const res = await query({ data: {} });

    expect(res).toEqual(channels);
  });

  it("depth のみをクエリパラメータに付与できる", async () => {
    const query = getChannelsFactory(api);
    const channels: GetChannelsRes = [];
    api.getChannels.mockResolvedValue(channels);

    const res = await query({ data: { depth: 5 } });

    expect(api.getChannels).toHaveBeenCalledWith({ depth: 5 });
    expect(res).toEqual(channels);
  });

  it("parent のみをクエリパラメータに付与できる", async () => {
    const query = getChannelsFactory(api);
    const channels: GetChannelsRes = [
      {
        id: "AAAA33884572",
        name: "meeting",
        topic: "",
        archived: false,
      },
    ];
    api.getChannels.mockResolvedValue(channels);

    const res = await query({ data: { parentId: "parent-id" } });

    expect(api.getChannels).toHaveBeenCalledWith({ parentId: "parent-id" });
    expect(res).toEqual(channels);
  });

  it("parent と depth をクエリパラメータに付与できる", async () => {
    const query = getChannelsFactory(api);
    const channels: GetChannelsRes = [
      {
        id: "AAAA33884572",
        name: "meeting",
        topic: "",
        archived: false,
      },
    ];
    api.getChannels.mockResolvedValue(channels);

    const res = await query({ data: { parentId: "parent-id", depth: 2 } });

    expect(api.getChannels).toHaveBeenCalledWith({
      parentId: "parent-id",
      depth: 2,
    });
    expect(res).toEqual(channels);
  });
});
