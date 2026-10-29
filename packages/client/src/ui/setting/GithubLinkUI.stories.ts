import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { GithubLinkUI } from "./GithubLinkUI";

const meta = {
  component: GithubLinkUI,
  args: {
    accountName: "laminne",
  },
} satisfies Meta<typeof GithubLinkUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
