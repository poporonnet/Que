import { useState } from "react";
import { authClient } from "#/features/auth/libs/authClient";
import { SignupCardUI } from "#/ui/auth/SignupCardUI";

// TODO: 認証系の実装
export const SignupCard = () => {
  const [loadingGithubAuth, setLoadingGithubAuth] = useState(false);
  const [loadingCreateAccount, setLoadingCreateAccount] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [nickname, setNickname] = useState("");

  const onClickGithubAuth = async () => {
    setLoadingGithubAuth(true);
    try {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/signup",
      });
    } catch {
      setLoadingGithubAuth(false);
    }
  };

  const onClickCreateAccount = async () => {
    setLoadingCreateAccount(true);
    try {
      // TODO: アカウント作成APIの呼び出し
    } finally {
      setLoadingCreateAccount(false);
    }
  };

  return (
    <SignupCardUI
      title="Que@Poporon Networkにサインアップ"
      onClickGithubAuth={onClickGithubAuth}
      loadingGithubAuth={loadingGithubAuth}
      accountName={accountName}
      onChangeAccountName={setAccountName}
      nickname={nickname}
      onChangeNickname={setNickname}
      onClickCreateAccount={onClickCreateAccount}
      loadingCreateAccount={loadingCreateAccount}
    />
  );
};
