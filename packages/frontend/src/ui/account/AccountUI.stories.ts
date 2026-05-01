import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountUI } from "./AccountUI";

const meta = {
  component: AccountUI,
} satisfies Meta<typeof AccountUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    icon: "",
    name: "popolphin",
    status: "online",
  },
};

export const Online: Story = {
  args: {
    icon: "",
    name: "popolphin",
    status: "online",
  },
};

export const Idling: Story = {
  args: {
    icon: "",
    name: "popolphin",
    status: "idling",
  },
};

export const Offline: Story = {
  args: {
    icon: "",
    name: "popolphin",
    status: "offline",
  },
};

export const Busy: Story = {
  args: {
    icon: "",
    name: "popolphin",
    status: "busy",
  },
};

export const Hiding: Story = {
  args: {
    icon: "",
    name: "popolphin",
    status: "hiding",
  },
};
