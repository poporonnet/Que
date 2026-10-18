import { useNavigate } from "@tanstack/react-router";
import { SettingPageUI } from "#/ui/setting/SettingPageUI";
import { SettingSectionUI } from "#/ui/setting/SettingSectionUI";
import { GithubLink } from "./GithubLink";
import { ProfileSetting } from "./ProfileSetting";

export type SettingProps = {
  accountName: string;
};

export const Setting = ({ accountName }: SettingProps) => {
  const navigate = useNavigate();

  return (
    <SettingPageUI onClickBack={() => navigate({ to: "/" })}>
      <SettingSectionUI title="プロフィール">
        <ProfileSetting accountName={accountName} />
      </SettingSectionUI>
      <SettingSectionUI title="GitHub連携">
        <GithubLink />
      </SettingSectionUI>
    </SettingPageUI>
  );
};
