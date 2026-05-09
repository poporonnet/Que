import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, fn } from "storybook/test";
import { MessageInputUI } from "./MessageInputUI";

type MessageInputUIProps = React.ComponentProps<typeof MessageInputUI>;

const MessageInputUIStoryHost = (args: MessageInputUIProps) => {
  const [message, setMessage] = useState(args.message);

  useEffect(() => {
    setMessage(args.message);
  }, [args.message]);

  return (
    <MessageInputUI {...args} message={message} onMessageChange={setMessage} />
  );
};

const meta = {
  component: MessageInputUI,
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <MessageInputUIStoryHost {...args} />
    </div>
  ),
  args: {
    message: "",
    channelName: "general",
    onMessageChange: fn(),
    onSend: fn(),
  },
} satisfies Meta<typeof MessageInputUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const textArea = canvas.getByLabelText("general へメッセージを入力");
    await userEvent.click(textArea);
    expect(textArea).toHaveValue("");

    await userEvent.type(textArea, "Hello");
    expect(textArea).toHaveValue("Hello");

    await userEvent.keyboard("{Enter}");
    expect(args.onSend).toHaveBeenCalledWith("Hello");
    expect(textArea).toHaveValue("");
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

export const Over4000Text: Story = {
  args: {
    message: "あ".repeat(4001),
  },
  play: async ({ canvas, userEvent, args }) => {
    const text = "あ".repeat(4001);
    const textArea = canvas.getByLabelText("general へメッセージを入力");

    await userEvent.click(textArea);
    expect(textArea).toHaveValue(text);

    await userEvent.keyboard("{Enter}");
    expect(args.onSend).not.toHaveBeenCalled();
    expect(textArea).toHaveValue(text);
  },
};
