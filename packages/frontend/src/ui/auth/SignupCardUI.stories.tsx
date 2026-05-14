import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { SignupCardUI, type SignupCardUIProps } from "./SignupCardUI";

const meta = {
  component: SignupCardUI,
  args: {
    onClickGithubAuth: fn(),
    onClickCreateAccount: fn(),
    onChangeAccountName: fn(),
    onChangeNickname: fn(),
  },
  render: (args) => {
    const [{ accountName, nickname }, updateArgs] =
      useArgs<SignupCardUIProps>();
    const onChangeAccountName = (value: string) => {
      action("onChangeAccountName")(value);
      updateArgs({ accountName: value });
    };
    const onChangeNickname = (value: string) => {
      action("onChangeNickname")(value);
      updateArgs({ nickname: value });
    };

    return (
      <SignupCardUI
        {...args}
        {...{ accountName, onChangeAccountName, nickname, onChangeNickname }}
      />
    );
  },
} satisfies Meta<typeof SignupCardUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Que@Poporon Networkにサインアップ",
  },
};
