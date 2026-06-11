import { beforeEach, describe, it, vi } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { getUnreadChannelsFactory } from "./getUnreadChannels";

const api = createApiMock();

describe("getUnreadChannelsQuery", () => {
  beforeEach(() => vi.clearAllMocks());

  it.skip("すべての未読を取得できる", async () => {
    const query = getUnreadChannelsFactory(api);

    await query();
  });
});
