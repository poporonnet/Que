import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { MessageUI } from "./MessageUI";

const meta = {
  component: MessageUI,
} satisfies Meta<typeof MessageUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    icon: "/favicon.ico",
    name: "popolphin",
    content: "メッセージ",
  },
};

export const LongText: Story = {
  args: {
    icon: "/favicon.ico",
    name: "popolphinpopolphinpopolphinpopolphinpopolphin",
    content:
      "ああああああああああああああああああああああああああああああああああああああああああああああああああああああ",
  },
};
