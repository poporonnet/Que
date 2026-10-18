import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { expect, fn } from "storybook/test";
import { GithubLinkUI } from "./GithubLinkUI";
import { ProfileSettingUI } from "./ProfileSettingUI";
import { SettingPageUI } from "./SettingPageUI";
import { SettingSectionUI } from "./SettingSectionUI";

const meta = {
  component: SettingPageUI,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    onClickBack: fn(),
    children: (
      <>
        <SettingSectionUI title="プロフィール">
          <ProfileSettingUI
            icon=""
            accountName="popolphin"
            displayName="残業は続くよどこまでも"
            onChangeDisplayName={fn()}
            onClickChangeIcon={fn()}
            onClickSave={fn()}
          />
        </SettingSectionUI>
        <SettingSectionUI title="GitHub連携">
          <GithubLinkUI accountName="Iaminne" />
        </SettingSectionUI>
      </>
    ),
  },
} satisfies Meta<typeof SettingPageUI>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("戻る"));
    await expect(args.onClickBack).toHaveBeenCalledOnce();
  },
};
