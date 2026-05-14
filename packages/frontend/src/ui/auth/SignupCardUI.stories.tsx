import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { SignupCardUI } from "./SignupCardUI";

const meta = {
  component: SignupCardUI,
  args: {
    onClickGithubAuth: fn(),
    onClickCreateAccount: fn(),
    onChangeAccountName: fn(),
    onChangeNickname: fn(),
  },
} satisfies Meta<typeof SignupCardUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Que@Poporon Networkにサインアップ",
  },
};
