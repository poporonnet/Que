import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { SigninCardUI } from "./SigninCardUI";

const meta = {
  component: SigninCardUI,
  args: {
    title: "Que@Poporon Networkにサインイン",
    onClickGithubAuth: fn(),
    onClickSignup: fn(),
  },
} satisfies Meta<typeof SigninCardUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const githubAuthButton = canvas.getByText("GitHubでサインイン", {
      selector: "button *",
    });
    const signupLink = canvas.getByText("signup");

    await userEvent.click(githubAuthButton);
    await expect(args.onClickGithubAuth).toHaveBeenCalledOnce();

    await userEvent.click(signupLink);
    await expect(args.onClickSignup).toHaveBeenCalledOnce();
  },
};

export const LoadingGithubAuth: Story = {
  args: {
    loadingGithubAuth: true,
  },
};
