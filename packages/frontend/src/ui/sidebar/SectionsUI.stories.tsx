import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionsUI } from "./SectionsUI";
import { SectionUI } from "./SectionUI";

const meta = {
  component: SectionsUI,
} satisfies Meta<typeof SectionUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <SectionUI title="セクション1">セクション1</SectionUI>
        <SectionUI title="セクション2">セクション2</SectionUI>
        <SectionUI title="セクション3">セクション3</SectionUI>
      </>
    ),
  },
};

export const InitialOpen: Story = {
  args: {
    defaultValue: ["セクション1", "セクション2"],
    children: (
      <>
        <SectionUI title="セクション1">セクション1</SectionUI>
        <SectionUI title="セクション2">セクション2</SectionUI>
        <SectionUI title="セクション3">セクション3</SectionUI>
      </>
    ),
  },
};
