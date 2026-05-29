import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { ChannelUI } from "./ChannelUI";

const meta = {
  component: ChannelUI,
  args: {
    onClick: fn(),
  },
} satisfies Meta<typeof ChannelUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    name: "雑談",
  },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByText("雑談");

    await userEvent.click(button);

    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Unread: Story = {
  args: {
    name: "雑談",
    isUnread: true,
  },
};
