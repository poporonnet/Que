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
  return [
    {
      id: "AAAA33884574",
      name: "popolphin",
      nickname: "Popolphin",
      active: true,
    },
  ];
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
export const getAccount = async (id: string): Promise<GetAccountRes> => {
  return {
    id,
    name: "popolphin",
    nickname: "Popolphin",
    bio: "Hello, world!",
    active: true,
  };
};

export type OnlineStatus = "online" | "idling" | "offline" | "busy" | "hiding";
export type GetAccountsOnlineStatusRes = {
  id: string;
  status: OnlineStatus;
}[];
/**
 * すべてのアカウントのオンライン状態を取得する
 */
export const getAccountsOnlineStatusRes =
  async (): Promise<GetAccountsOnlineStatusRes> => {
    return [
      {
        id: "AAAA33884574",
        status: "online",
      },
    ];
  };

export type UpdateNicknameRes = {
  nickname: string;
};
/**
 * ログインアカウントのニックネームを変更する
 */
export const updateNickname = async (
  nickname: string,
): Promise<UpdateNicknameRes> => {
  return { nickname };
};

export type UpdateBioRes = {
  bio: string;
};
/**
 * ログインアカウントのBioを変更する
 */
export const updateBio = async (bio: string): Promise<UpdateBioRes> => {
  return { bio };
};

export type ActivateAccountRes = {
  id: string;
  name: string;
};
/**
 * 仮登録中のログインアカウントを有効化する
 */
export const activateAccount = async (
  name: string,
): Promise<ActivateAccountRes> => {
  return {
    id: "AAAA33884574",
    name,
  };
};
