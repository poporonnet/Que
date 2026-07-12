import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "#/features/auth/libs/authClient";
import { SigninCardUI } from "#/ui/auth/SigninCardUI";

// TODO: 認証系の実装
export const SigninCard = () => {
  const navigate = useNavigate();
  const [loadingGithubAuth, setLoadingGithubAuth] = useState(false);

  const onClickGithubAuth = async () => {
    setLoadingGithubAuth(true);
    try {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
      });
    } catch {
      setLoadingGithubAuth(false);
    }
  };

  return (
    <SigninCardUI
      title="Que@Poporon Networkにサインイン"
      onClickGithubAuth={onClickGithubAuth}
      loadingGithubAuth={loadingGithubAuth}
      onClickSignup={() => navigate({ to: "/signup" })}
    />
  );
};
