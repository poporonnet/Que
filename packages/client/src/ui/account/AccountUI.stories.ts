import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { AccountUI } from "./AccountUI";

const meta = {
  component: AccountUI,
  args: {
    icon: "",
    name: "popolphin",
  },
} satisfies Meta<typeof AccountUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    status: "online",
  },
};

export const Online: Story = {
  args: {
    status: "online",
  },
};

export const Idling: Story = {
  args: {
    status: "idling",
  },
};

export const Offline: Story = {
  args: {
    status: "offline",
  },
};

export const Busy: Story = {
  args: {
    status: "busy",
  },
};

export const Hiding: Story = {
  args: {
    status: "hiding",
  },
};
