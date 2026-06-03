import { fetcher } from "./utils/fetcher";

export type GetMessagesURLProps = {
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
}: GetMessagesURLProps): Promise<GetMessagesRes> => {
  return await fetcher.get<GetMessagesRes>(`/channels/${channelId}/messages`);
};

export type CreateMessagesURLProps = {
  channelId: string;
};
export type CreateMessagesBodyProps = {
  content: string;
};
export type CreateMessageRes = {
  id: string;
};
/**
 * メッセージを投稿する
 */
export const createMessage = async (
  { channelId }: CreateMessagesURLProps,
  { content }: CreateMessagesBodyProps,
): Promise<CreateMessageRes> => {
  return await fetcher.post<CreateMessageRes>(
    `/channels/${channelId}/messages`,
    { content },
  );
};

export type DeleteMessageURLProps = {
  channelId: string;
  messageId: string;
};
export type DeleteMessageRes = {};
/**
 * メッセージを削除する
 */
export const deleteMessage = async ({
  channelId,
  messageId,
}: DeleteMessageURLProps): Promise<DeleteMessageRes> => {
  return await fetcher.delete<DeleteMessageRes>(
    `/channels/${channelId}/messages/${messageId}`,
  );
};

export type editMessageURLProps = {
  channelId: string;
  messageId: string;
};
export type editMessageBodyProps = {
  content: string;
};
export type EditMessageRes = {
  content: string;
};
/**
 * メッセージを更新する
 */
export const editMessage = async (
  { channelId, messageId }: editMessageURLProps,
  { content }: editMessageBodyProps,
): Promise<EditMessageRes> => {
  return await fetcher.put<EditMessageRes>(
    `/channels/${channelId}/messages/${messageId}`,
    { content },
  );
};
