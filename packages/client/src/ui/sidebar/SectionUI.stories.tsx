import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { SectionsUI } from "./SectionsUI";
import { SectionUI } from "./SectionUI";

const meta = {
  component: SectionUI,
  render: (args) => (
    <SectionsUI>
      <SectionUI {...args} />
    </SectionsUI>
  ),
} satisfies Meta<typeof SectionUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Section 1",
    children: "セクション1",
  },
};
