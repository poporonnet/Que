import { useState } from "react";
import { ProfileSettingUI } from "#/ui/setting/ProfileSettingUI";

export type ProfileSettingProps = {
  accountName: string;
};

export const ProfileSetting = ({ accountName }: ProfileSettingProps) => {
  // TODO: 保存済みの表示名を API から取得する
  const savedDisplayName = "";
  const [displayName, setDisplayName] = useState(savedDisplayName);

  const onClickChangeIcon = () => {
    // TODO: アイコン変更の実装
  };

  const onClickSave = () => {
    // TODO: 表示名の更新 API の呼び出し (useMutation の isPending を loadingSave に渡す)
  };

  return (
    <ProfileSettingUI
      icon=""
      accountName={accountName}
      displayName={displayName}
      onChangeDisplayName={setDisplayName}
      onClickChangeIcon={onClickChangeIcon}
      onClickSave={onClickSave}
      disabledSave={displayName === savedDisplayName}
    />
  );
};
