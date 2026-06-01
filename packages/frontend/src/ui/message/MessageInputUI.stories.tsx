import { Box } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { MessageInputUI } from "./MessageInputUI";

const meta = {
  component: MessageInputUI,
  render: (args) => (
    <Box w="20rem">
      <MessageInputUI {...args} />
    </Box>
  ),
  args: {
    channelName: "general",
    onMessageChange: fn(),
    onSubmit: fn(),
    errorMessage: "",
  },
} satisfies Meta<typeof MessageInputUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const textArea = canvas.getByLabelText("general へメッセージを入力");
    await userEvent.click(textArea);

    await userEvent.type(textArea, "Hello, world!");
    await expect(args.onMessageChange).toHaveBeenLastCalledWith(
      "Hello, world!",
    );

    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).toHaveBeenCalled();

    await userEvent.clear(textArea);
  },
};

export const WithText: Story = {
  args: {
    message: "Welcome to Poporon Network!",
  },
};

export const Multiline: Story = {
  args: {
    message: ["1 行目", "2 行目", "3 行目", "4 行目"].join("\n"),
  },
};

export const withErrorMessage: Story = {
  args: {
    message: "あ".repeat(4001),
    errorMessage: "文字数は4000文字以下です",
  },
};
