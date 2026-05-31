import { Stack, Text } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, waitFor } from "storybook/test";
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

export const LongSection: Story = {
  render: (args) => (
    <Stack h="15rem" w="10rem">
      <SectionsUI {...args} />
    </Stack>
  ),
  args: {
    defaultValue: ["Section 1", "Section 2", "Section 3"],
    children: (
      <>
        <SectionUI title="Section 1">
          <Text>セクション1</Text>
          <Text>セクション1</Text>
          <Text>セクション1</Text>
        </SectionUI>
        <SectionUI title="Section 2">
          <Text>セクション2</Text>
          <Text>セクション2</Text>
          <Text>セクション2</Text>
        </SectionUI>
        <SectionUI title="Section 3">
          <Text>セクション3</Text>
          <Text>セクション3</Text>
          <Text>セクション3</Text>
        </SectionUI>
      </>
    ),
  },
};
