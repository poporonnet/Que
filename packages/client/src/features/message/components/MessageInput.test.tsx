import { mutationOptions } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { createTestRenderer } from "#/shared/components/testRenderer";
import type { postMessageFactory } from "../queries/postMessage";
import { MessageInput } from "./MessageInput";

const postMessageQuery = vi.fn<ReturnType<typeof postMessageFactory>>();

vi.mock(import("../queries/postMessage"), () => ({
  postMessageOptions: () =>
    mutationOptions({
      mutationFn: postMessageQuery,
    }),
}));

describe("MessageInput", () => {
  beforeEach(() => vi.clearAllMocks());

  it("入力したメッセージを送信できる", async () => {
    const { render } = createTestRenderer();
    const screen = await render(
      <MessageInput channel={{ id: "id", name: "general" }} />,
    );
    postMessageQuery.mockResolvedValue({ id: "abc" });

    const message = "Hello, world!";
    const input = screen.getByRole("textbox");
    await input.fill(message);
    await userEvent.keyboard("{Enter}");

    expect(postMessageQuery).toHaveBeenCalledWith(
      {
        data: {
          channelId: "id",
          content: message,
        },
      },
      expect.any(Object),
    );
    await expect.element(input).toHaveValue("");
  });

  it("入力が空の場合は送信しない", async () => {
    const { render } = createTestRenderer();
    const screen = await render(
      <MessageInput channel={{ id: "id", name: "general" }} />,
    );

    const input = screen.getByRole("textbox");
    await input.fill("");
    await userEvent.keyboard("{Enter}");

    expect(postMessageQuery).not.toHaveBeenCalled();
  });

  it("送信に失敗した場合は入力をリセットしない", async () => {
    const { render } = createTestRenderer();
    const screen = await render(
      <MessageInput channel={{ id: "id", name: "general" }} />,
    );
    postMessageQuery.mockRejectedValue(undefined);

    const message = "Hello, world!";
    const input = screen.getByRole("textbox");
    await input.fill(message);
    await userEvent.keyboard("{Enter}");

    expect(postMessageQuery).toHaveBeenCalled();
    await expect.element(input).toHaveValue(message);
  });
});
