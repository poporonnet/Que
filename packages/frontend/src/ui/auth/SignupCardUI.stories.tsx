import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { SignupCardUI } from "./SignupCardUI";

const meta = {
  component: SignupCardUI,
  args: {
    title: "Que@Poporon Networkにサインアップ",
    onClickGithubAuth: fn(),
    onClickCreateAccount: fn(),
    onChangeAccountName: fn(),
    onChangeNickname: fn(),
  },
} satisfies Meta<typeof SignupCardUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const githubAuthButton = canvas.getByText("GitHubで認証", {
      selector: "button *",
    });
    const accountNameInput = canvas.getByLabelText("アカウント名", {
      exact: false,
    });
    const nicknameInput = canvas.getByLabelText("ニックネーム", {
      exact: false,
    });
    const createAccountButton = canvas.getByText("アカウントを作成", {
      selector: "button *",
    });

    await userEvent.click(githubAuthButton);
    await expect(args.onClickGithubAuth).toHaveBeenCalledOnce();

    await userEvent.type(accountNameInput, "account_name");
    await expect(args.onChangeAccountName).toHaveBeenLastCalledWith(
      "account_name",
    );
    await userEvent.clear(accountNameInput);

    await userEvent.type(nicknameInput, "nickname");
    await expect(args.onChangeNickname).toHaveBeenLastCalledWith("nickname");
    await userEvent.clear(nicknameInput);

    await userEvent.click(createAccountButton);
    await expect(args.onClickGithubAuth).toHaveBeenCalledOnce();
  },
};

export const Step1Done: Story = {
  args: {
    githubAccountName: "popolphin",
  },
};

export const Step2Done: Story = {
  args: {
    githubAccountName: "popolphin",
    accountName: "popolphin",
  },
};

export const Step3Done: Story = {
  args: {
    githubAccountName: "popolphin",
    accountName: "popolphin",
    loadingCreateAccount: true,
  },
};

export const LoadingGithubAuth: Story = {
  args: {
    loadingGithubAuth: true,
  },
};

export const LoadingCreateAccount: Story = {
  args: {
    loadingCreateAccount: true,
  },
};
