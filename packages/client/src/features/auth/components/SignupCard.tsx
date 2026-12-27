import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "#/features/auth/libs/authClient";
import { SignupCardUI } from "#/ui/auth/SignupCardUI";
import { activateAccountOptions } from "../queries/activateAccount";

export type SignupCardProps = {
  redirectTo: string;
};

// TODO: エラーのUI表示
export const SignupCard = ({ redirectTo }: SignupCardProps) => {
  const [loadingGithubAuth, setLoadingGithubAuth] = useState(false);
  const [loadingCreateAccount, setLoadingCreateAccount] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [nickname, setNickname] = useState("");
  const navigate = useNavigate();
  const { data: session, isPending, isRefetching } = authClient.useSession();
  const activateAccount = useMutation(activateAccountOptions());

  const onClickGithubAuth = async () => {
    setLoadingGithubAuth(true);
    try {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: location.href,
      });
    } catch (err) {
      console.error(err);
    }
    setLoadingGithubAuth(false);
  };

  const onClickCreateAccount = async () => {
    if (!accountName) return;

    setLoadingCreateAccount(true);

    activateAccount.mutate(
      {
        data: { name: accountName, nickname },
      },
      {
        onSuccess: () => navigate({ to: redirectTo }),
        onSettled: () => setLoadingCreateAccount(false),
      },
    );
  };

  return (
    <SignupCardUI
      title="Que@Poporon Networkにサインアップ"
      onClickGithubAuth={onClickGithubAuth}
      loadingGithubAuth={isPending || isRefetching || loadingGithubAuth}
      githubAccountName={session?.user.name}
      accountName={accountName}
      onChangeAccountName={setAccountName}
      nickname={nickname}
      onChangeNickname={setNickname}
      onClickCreateAccount={onClickCreateAccount}
      loadingCreateAccount={loadingCreateAccount}
    />
  );
};
