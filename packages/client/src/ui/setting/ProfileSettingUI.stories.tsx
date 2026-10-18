import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { ProfileSettingUI } from "./ProfileSettingUI";

const meta = {
  component: ProfileSettingUI,
  args: {
    icon: "",
    accountName: "popolphin",
    displayName: "残業は続くよどこまでも",
    onChangeDisplayName: fn(),
    onClickChangeIcon: fn(),
    onClickSave: fn(),
  },
} satisfies Meta<typeof ProfileSettingUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("アイコンを変更"));
    await expect(args.onClickChangeIcon).toHaveBeenCalledOnce();

    const displayNameInput = canvas.getByLabelText("表示名");
    await userEvent.type(displayNameInput, "!");
    await expect(args.onChangeDisplayName).toHaveBeenCalled();

    await userEvent.clear(displayNameInput);
    await expect(displayNameInput).toHaveValue("");
    await expect(args.onChangeDisplayName).toHaveBeenLastCalledWith("");

    await expect(canvas.getByText("@popolphin")).toBeVisible();

    const saveButton = canvas.getByRole("button", { name: "設定を保存" });
    await expect(saveButton).toBeEnabled();
    await userEvent.click(saveButton);
    await expect(args.onClickSave).toHaveBeenCalledOnce();
  },
};

export const DisabledSave: Story = {
  args: {
    disabledSave: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "設定を保存" }),
    ).toBeDisabled();
  },
};

export const EmptyDisplayName: Story = {
  args: {
    displayName: "",
  },
};

export const LoadingSave: Story = {
  args: {
    loadingSave: true,
  },
};
