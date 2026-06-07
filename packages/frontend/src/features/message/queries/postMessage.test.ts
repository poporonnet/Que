import { beforeAll, describe, expect, it, vi } from "vitest";
import { createApiMock } from "#/shared/queries/apiMock";
import { postMessageFactory } from "./postMessage";

const api = createApiMock();

describe("postMessageQuery", () => {
  beforeAll(() => vi.clearAllMocks());

  it.skip("メッセージを投稿できる", async () => {
    const query = postMessageFactory(api);
    api.createMessage.mockResolvedValue({ id: "id" });

    const res = await query({
      data: { channelId: "abc123", content: "Hello, world!" },
    });

    expect(res.id).toBe("id");
  });
});
