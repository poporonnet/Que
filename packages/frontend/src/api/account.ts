import { fetcher } from "./utils/fetcher";

export type GetAccountsRes = {
  id: string;
  name: string;
  nickname?: string;
  active: boolean;
}[];
/**
 * すべてのアカウントを取得する
 */
export const getAccounts = async (): Promise<GetAccountsRes> => {
  return await fetcher.get<GetAccountsRes>("/accounts", {});
};

export type GetAccountProps = {
  id: string;
};
export type GetAccountRes = {
  id: string;
  name: string;
  nickname?: string;
  bio: string;
  active: boolean;
};
/**
 * アカウントを取得する
 */
export const getAccount = async ({
  id,
}: GetAccountProps): Promise<GetAccountRes> => {
  return await fetcher.get<GetAccountRes>(`/accounts/${id}`, {});
};

export type OnlineStatus = "online" | "idling" | "offline" | "busy" | "hiding";
export type GetAccountsOnlineStatusRes = {
  id: string;
  status: OnlineStatus;
}[];
/**
 * すべてのアカウントのオンライン状態を取得する
 */
export const getAccountsOnlineStatus =
  async (): Promise<GetAccountsOnlineStatusRes> => {
    return await fetcher.get<GetAccountsOnlineStatusRes>(
      "/accounts/online",
      {},
    );
  };

export type UpdateNicknameProps = {
  nickname: string;
};
export type UpdateNicknameRes = {
  nickname: string;
};
/**
 * ログインアカウントのニックネームを変更する
 */
export const updateNickname = async ({
  nickname,
}: UpdateNicknameProps): Promise<UpdateNicknameRes> => {
  return await fetcher.put<UpdateNicknameRes>("/accounts/@me/nickname", {
    nickname,
  });
};

export type UpdateBioProps = {
  bio: string;
};
export type UpdateBioRes = {
  bio: string;
};
/**
 * ログインアカウントのBioを変更する
 */
export const updateBio = async ({
  bio,
}: UpdateBioProps): Promise<UpdateBioRes> => {
  return await fetcher.put<UpdateBioRes>("/accounts/@me/bio", { bio });
};

export type ActivateAccountProps = {
  name: string;
};
export type ActivateAccountRes = {
  id: string;
  name: string;
};
/**
 * 仮登録中のログインアカウントを有効化する
 */
export const activateAccount = async ({
  name,
}: ActivateAccountProps): Promise<ActivateAccountRes> => {
  return await fetcher.post<ActivateAccountRes>("/accounts/@me/activate", {
    name,
  });
};
