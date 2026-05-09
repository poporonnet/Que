import { Box } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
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
    message: "",
    channelName: "general",
    onMessageChange: fn(),
    onSubmit: fn(),
    errorMessage: "",
  },
} satisfies Meta<typeof MessageInputUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    message: "",
  },
  play: async ({ canvas, userEvent, args }) => {
    const textArea = canvas.getByLabelText("general へメッセージを入力");
    await userEvent.click(textArea);

    await userEvent.keyboard("{Enter}");
    expect(args.onSubmit).toHaveBeenCalled();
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
