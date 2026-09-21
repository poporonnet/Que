import { Box } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, waitFor } from "storybook/test";
import { SectionsUI } from "#/ui/sidebar/SectionsUI";
import { SectionUI } from "#/ui/sidebar/SectionUI";
import { AccountsSectionUI } from "./AccountsSectionUI";

const sampleAccounts = [
  {
    id: "1",
    icon: "",
    name: "残業は続くよどこまでも",
    status: "online" as const,
  },
  {
    id: "2",
    icon: "",
    name: "mentaitai",
    status: "busy" as const,
  },
  {
    id: "3",
    icon: "",
    name: "popolphin",
    status: "offline" as const,
  },
];

const meta = {
  component: AccountsSectionUI,
  render: (args) => (
    <Box bg="#444444" c="white" p="0.5rem" w="16rem">
      <SectionsUI defaultValue={["メンバー"]}>
        <SectionUI title="メンバー">
          <AccountsSectionUI {...args} />
        </SectionUI>
      </SectionsUI>
    </Box>
  ),
  args: {
    accounts: sampleAccounts,
  },
} satisfies Meta<typeof AccountsSectionUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "メンバー" });
    const member = canvas.getByText("mentaitai");

    await expect(member).toBeVisible();
    await userEvent.click(button);
    await waitFor(() => expect(member).not.toBeVisible());
    await userEvent.click(button);
    await waitFor(() => expect(member).toBeVisible());
  },
};

export const Empty: Story = {
  args: {
    accounts: [],
  },
};
