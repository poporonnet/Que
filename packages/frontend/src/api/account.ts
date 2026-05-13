export type GetAccountsRes = {
  id: string;
  name: string;
  nickname?: string;
  active: boolean;
}[];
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
export const updateNickname = async (
  nickname: string,
): Promise<UpdateNicknameRes> => {
  return { nickname };
};

export type UpdateBioRes = {
  bio: string;
};
export const updateBio = async (bio: string): Promise<UpdateBioRes> => {
  return { bio };
};

export type ActivateAccountRes = {
  id: string;
  name: string;
};
export const activateAccount = async (
  name: string,
): Promise<ActivateAccountRes> => {
  return {
    id: "AAAA33884574",
    name,
  };
};
