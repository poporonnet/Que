import { beforeAll, describe, it, vi } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { getBookmarksFactory } from "./getBookmarks";

const api = createApiMock();

describe("getChannelsQuery", () => {
  beforeAll(() => vi.clearAllMocks());

  it.skip("すべてのチャンネルを取得できる", async () => {
    const query = getBookmarksFactory(api);

    await query();
  });
});
