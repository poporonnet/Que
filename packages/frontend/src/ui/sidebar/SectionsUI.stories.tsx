import type { Meta, StoryObj } from "@storybook/react-vite";
import { waitFor } from "storybook/test";
import { expect } from "vitest";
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
        <SectionUI title="Section 1">セクション1</SectionUI>
        <SectionUI title="Section 2">セクション2</SectionUI>
        <SectionUI title="Section 3">セクション3</SectionUI>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    const button1 = canvas.getByRole("button", { name: "Section 1" });
    const button2 = canvas.getByRole("button", { name: "Section 2" });
    const content1 = canvas.getByText("セクション1");
    const content2 = canvas.getByText("セクション2");

    expect(content1).not.toBeVisible();
    expect(content2).not.toBeVisible();

    await userEvent.click(button1);

    await waitFor(() => expect(content1).toBeVisible());

    await userEvent.click(button2);

    expect(content1).toBeVisible();
    await waitFor(() => expect(content2).toBeVisible());
  },
};

export const InitialOpen: Story = {
  args: {
    defaultValue: ["Section 1", "Section 2"],
    children: (
      <>
        <SectionUI title="Section 1">セクション1</SectionUI>
        <SectionUI title="Section 2">セクション2</SectionUI>
        <SectionUI title="Section 3">セクション3</SectionUI>
      </>
    ),
  },
  play: async ({ canvas }) => {
    expect(canvas.getByText("セクション1")).toBeVisible();
    expect(canvas.getByText("セクション2")).toBeVisible();
    expect(canvas.getByText("セクション3")).not.toBeVisible();
  },
};
