import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  archiveChannel,
  createChannel,
  getChannels,
  unarchiveChannel,
  updateChannelName,
  updateChannelTopic,
  updateParentChannel,
} from "./channel";
import { fetcher } from "./utils/fetcher";

vi.mock("./utils/fetcher", () => ({
  fetcher: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("channel API", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("getChannels", () => {
    it("チャンネル一覧を取得できる", async () => {
      const channels = [
        { id: "id1", name: "general", topic: "", archived: false },
      ];
      vi.mocked(fetcher.get).mockResolvedValue(channels);

      const res = await getChannels();

      expect(fetcher.get).toHaveBeenCalledWith("/channels", undefined);
      expect(res).toEqual(channels);
    });

    it("depth のみをクエリパラメータに付与できる", async () => {
      vi.mocked(fetcher.get).mockResolvedValue([]);

      await getChannels({ depth: 5 });

      expect(fetcher.get).toHaveBeenCalledWith("/channels", {
        depth: "5",
      });
    });

    it("parent と depth をクエリパラメータに付与できる", async () => {
      vi.mocked(fetcher.get).mockResolvedValue([]);

      await getChannels({ parentId: "parent-id", depth: 2 });

      expect(fetcher.get).toHaveBeenCalledWith("/channels", {
        parent: "parent-id",
        depth: "2",
      });
    });
  });

  describe("createChannel", () => {
    it("チャンネルを作成できる", async () => {
      vi.mocked(fetcher.post).mockResolvedValue({ id: "new-id" });

      const res = await createChannel({
        name: "general",
        topic: "topic",
        parentId: null,
      });

      expect(fetcher.post).toHaveBeenCalledWith("/channels", {
        name: "general",
        topic: "topic",
        parentId: null,
      });
      expect(res).toEqual({ id: "new-id" });
    });
  });

  describe("updateChannelName", () => {
    it("チャンネル名を変更できる", async () => {
      vi.mocked(fetcher.put).mockResolvedValue({ name: "new-name" });

      const res = await updateChannelName({ id: "id1", name: "new-name" });

      expect(fetcher.put).toHaveBeenCalledWith("/channels/id1/name", {
        name: "new-name",
      });
      expect(res).toEqual({ name: "new-name" });
    });
  });

  describe("updateChannelTopic", () => {
    it("チャンネルトピックを変更できる", async () => {
      vi.mocked(fetcher.put).mockResolvedValue({ topic: "new-topic" });

      const res = await updateChannelTopic({ id: "id1", topic: "new-topic" });

      expect(fetcher.put).toHaveBeenCalledWith("/channels/id1/topic", {
        topic: "new-topic",
      });
      expect(res).toEqual({ topic: "new-topic" });
    });
  });

  describe("archiveChannel", () => {
    it("チャンネルをアーカイブできる", async () => {
      vi.mocked(fetcher.post).mockResolvedValue({});

      const res = await archiveChannel({ id: "id1" });

      expect(fetcher.post).toHaveBeenCalledWith("/channels/id1/archive", {});
      expect(res).toEqual({});
    });
  });

  describe("unarchiveChannel", () => {
    it("チャンネルのアーカイブを解除できる", async () => {
      vi.mocked(fetcher.delete).mockResolvedValue({});

      const res = await unarchiveChannel({ id: "id1" });

      expect(fetcher.delete).toHaveBeenCalledWith("/channels/id1/archive");
      expect(res).toEqual({});
    });
  });

  describe("updateParentChannel", () => {
    it("親チャンネルを変更できる", async () => {
      vi.mocked(fetcher.put).mockResolvedValue({});

      const res = await updateParentChannel({
        id: "id1",
        parentId: "parent-id",
      });

      expect(fetcher.put).toHaveBeenCalledWith("/channels/id1/move", {
        parentId: "parent-id",
      });
      expect(res).toEqual({});
    });
  });
});
