import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { SettingPageUI } from "#/ui/setting/SettingPageUI";
import { SettingSectionUI } from "#/ui/setting/SettingSectionUI";
import { GithubLink } from "./GithubLink";
import { ProfileSetting } from "./ProfileSetting";

export type SettingProps = {
  accountName: string;
};

export const Setting = ({ accountName }: SettingProps) => {
  const router = useRouter();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();
  const handleOnClickBack = () => {
    canGoBack ? router.history.back() : navigate({ to: "/" });
  };

  return (
    <SettingPageUI onClickBack={() => handleOnClickBack()}>
      <SettingSectionUI title="プロフィール">
        <ProfileSetting accountName={accountName} />
      </SettingSectionUI>
      <SettingSectionUI title="GitHub連携">
        <GithubLink />
      </SettingSectionUI>
    </SettingPageUI>
  );
};
