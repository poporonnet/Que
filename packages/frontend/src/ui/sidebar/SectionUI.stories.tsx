import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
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
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button");
    const content = canvas.getByText("セクション1");

    await userEvent.click(button);

    await waitFor(() => expect(content).toBeVisible(), { timeout: 1000 });

    await userEvent.click(button);

    await waitFor(() => expect(content).not.toBeVisible(), { timeout: 1000 });
  },
};
