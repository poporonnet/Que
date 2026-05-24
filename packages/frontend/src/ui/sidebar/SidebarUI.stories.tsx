import { Box } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { SectionsUI } from "./SectionsUI";
import { SectionUI } from "./SectionUI";
import { SidebarUI } from "./SidebarUI";

const meta = {
  component: SidebarUI,
  render: (args) => (
    <Box h="40rem">
      <SidebarUI {...args} />
    </Box>
  ),
  args: {
    accountIcon: "/favicon.ico",
    accountName: "popolphin",
    toggleExpand: fn(),
    onClickSearch: fn(),
    onClickHome: fn(),
    onClickSettings: fn(),
    children: undefined,
  },
} satisfies Meta<typeof SidebarUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    width: 200,
    expanded: true,
  },
  play: async ({ canvas, userEvent, args }) => {
    const collapse = canvas.getByLabelText("Collapse");
    const search = canvas.getByLabelText("Search");
    const home = canvas.getByText("ホーム");
    const settings = canvas.getByLabelText("Settings");

    await userEvent.click(collapse);
    await expect(args.toggleExpand).toHaveBeenCalledOnce();

    await userEvent.click(search);
    await expect(args.onClickSearch).toHaveBeenCalledOnce();

    await userEvent.click(home);
    await expect(args.onClickHome).toHaveBeenCalledOnce();

    await userEvent.click(settings);
    await expect(args.onClickSettings).toHaveBeenCalledOnce();
  },
};

export const WithSections: Story = {
  args: {
    width: 200,
    expanded: true,
    children: (
      <SectionsUI>
        <SectionUI title="未読">未読</SectionUI>
        <SectionUI title="ブックマーク">ブックマーク</SectionUI>
        <SectionUI title="チャンネル一覧">チャンネル一覧</SectionUI>
        <SectionUI title="メンバー">メンバー</SectionUI>
      </SectionsUI>
    ),
  },
};

export const Collapsed: Story = {
  args: {
    width: 45,
    expanded: false,
  },
};
