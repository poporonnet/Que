import { Result } from "@mikuroxina/mini-fn";
import { Octokit } from "@octokit/rest";
import type { GithubProfile } from "better-auth";
import type { PromiseResult } from "#/types/miniFn.js";

export type GitHubUser = {
  user: {
    name: string;
    email: string;
    image: string;
    emailVerified: boolean;
  };
  data: GithubProfile;
};

export const fetchGitHubUser = async (
  accessToken: string,
  org: string,
): PromiseResult<Error, GitHubUser> => {
  const octokit = new Octokit({ auth: accessToken });

  // 受け取ったユーザーのトークンを使ってユーザー情報を取得
  const { data: userInfo } = await octokit.rest.users.getAuthenticated();

  try {
    // 指定したorgに入っているかをチェック．
    await octokit.rest.orgs.checkMembershipForUser({
      org,
      username: userInfo.login,
    });
  } catch (e) {
    return Result.err(new Error(`Not a member of ${org}`, { cause: e }));
  }

  /* 
  Note: ログイン時に使うメールアドレスを取得する．
  primary emailが1回のfetchで取得できない可能性があるが，その場合はエラーにする
  cf. https://docs.github.com/en/rest/users/emails?apiVersion=2026-03-10#list-email-addresses-for-the-authenticated-user
  */
  const primaryEmail = await octokit.rest.users
    .listEmailsForAuthenticatedUser()
    .then(({ data }) => data.find((e) => e.primary && e.verified)?.email);
  if (!primaryEmail) return Result.err(new Error("Primary email not found"));

  return Result.ok({
    user: {
      name: userInfo.name ?? userInfo.login,
      email: primaryEmail,
      image: userInfo.avatar_url,
      emailVerified: true,
    },
    data: {
      ...userInfo,
      id: String(userInfo.id),
    } as unknown as GithubProfile,
  });
};
