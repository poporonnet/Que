export type GetMessagesRes = {
  id: string;
  content: string;
  authorId: string;
  channelId: string;
  createdAt: string;
  updatedAt: string | null;
}[];

/**
 * チャンネルのメッセージを取得する
 */
export const getMessages = async (): Promise<GetMessagesRes> => {
  return [
    {
      id: "AA139384",
      content: "hello\nworld!",
      authorId: "BA38493",
      channelId: "AAA24983829J3",
      createdAt: "2026-05-06T01:37:00.000Z",
      updatedAt: null,
    },
  ];
};

export type CreateMessageRes = {
  id: string;
};

/**
 * メッセージを投稿する
 */
export const createMessage = async (): Promise<CreateMessageRes> => {
  return {
    id: "AAAA33884592",
  };
};

export type DeleteMessageRes = {};

/**
 * メッセージを削除する
 */
export const deleteMessage = async (): Promise<DeleteMessageRes> => {
  return {};
};

export type EditMessageRes = {
  content: string;
};

/**
 * メッセージを更新する
 */
export const editMessage = async (content: string): Promise<EditMessageRes> => {
  return { content };
};
