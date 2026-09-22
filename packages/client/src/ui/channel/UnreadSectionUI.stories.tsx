import { Box } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { fn } from "storybook/test";
import { SectionsUI } from "#/ui/sidebar/SectionsUI";
import { UnreadSectionUI } from "./UnreadSectionUI";

const meta = {
  component: UnreadSectionUI,
  render: (args) => (
    <Box bg="#444444" c="white" p="0.5rem" w="16rem">
      <SectionsUI defaultValue={[`未読 (${args.channels.length})`]}>
        <UnreadSectionUI {...args} />
      </SectionsUI>
    </Box>
  ),
  args: {
    channels: [
      { name: "雑談", onClick: fn() },
      { name: "times/lami", onClick: fn() },
      { name: "times/tufu", onClick: fn() },
    ],
  },
} satisfies Meta<typeof UnreadSectionUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    channels: [],
  },
};
