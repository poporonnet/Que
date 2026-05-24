import { Button, Textarea, TextInput, Timeline } from "@mantine/core";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { TimelineItemBody } from "./TimelineItemBody";

const meta = {
  component: TimelineItemBody,
} satisfies Meta<typeof TimelineItemBody>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "ステップ1",
    description: "ステップ1の説明",
    children: <>ステップ1の操作</>,
  },
};

export const InTimeline: Story = {
  args: {
    title: "",
    description: "",
  },
  argTypes: {
    title: { control: false },
    description: { control: false },
    children: { control: false },
  },
  render: () => (
    <Timeline active={1}>
      <Timeline.Item>
        <TimelineItemBody title="ステップ1" description="ステップ1の説明">
          <Button w="15rem">決定</Button>
        </TimelineItemBody>
      </Timeline.Item>
      <Timeline.Item>
        <TimelineItemBody title="ステップ2" description="ステップ2の説明">
          <TextInput w="15rem" />
          <TextInput w="15rem" />
        </TimelineItemBody>
      </Timeline.Item>
      <Timeline.Item>
        <TimelineItemBody title="ステップ3" description="ステップ3の説明">
          <Textarea w="15rem" />
          <Button w="15rem">送信</Button>
        </TimelineItemBody>
      </Timeline.Item>
    </Timeline>
  ),
};
