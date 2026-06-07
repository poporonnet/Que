import { fetcher } from "./utils/fetcher";

export type GetMessagesProps = {
  channelId: string;
};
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
export const getMessages = async ({
  channelId,
}: GetMessagesProps): Promise<GetMessagesRes> => {
  return await fetcher.get<GetMessagesRes>(
    `/channels/${channelId}/messages`,
    {},
  );
};

export type CreateMessageProps = {
  channelId: string;
  content: string;
};
export type CreateMessageRes = {
  id: string;
};
/**
 * メッセージを投稿する
 */
export const createMessage = async ({
  channelId,
  content,
}: CreateMessageProps): Promise<CreateMessageRes> => {
  return await fetcher.post<CreateMessageRes>(
    `/channels/${channelId}/messages`,
    { content },
  );
};

export type DeleteMessageProps = {
  channelId: string;
  messageId: string;
};
export type DeleteMessageRes = { [key: string]: never };
/**
 * メッセージを削除する
 */
export const deleteMessage = async ({
  channelId,
  messageId,
}: DeleteMessageProps): Promise<DeleteMessageRes> => {
  return await fetcher.delete<DeleteMessageRes>(
    `/channels/${channelId}/messages/${messageId}`,
    {},
  );
};

export type EditMessageProps = {
  channelId: string;
  messageId: string;
  content: string;
};
export type EditMessageRes = {
  content: string;
};
/**
 * メッセージを更新する
 */
export const editMessage = async ({
  channelId,
  messageId,
  content,
}: EditMessageProps): Promise<EditMessageRes> => {
  return await fetcher.put<EditMessageRes>(
    `/channels/${channelId}/messages/${messageId}`,
    { content },
  );
};
