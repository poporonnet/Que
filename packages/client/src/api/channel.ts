import { fetcher } from "./utils/fetcher";

export type GetChannelsProps = {
  parentId?: string | null;
  depth?: number | null;
};
export type GetChannelsRes = {
  id: string;
  name: string;
  topic: string;
  archived: boolean;
  children?: GetChannelsRes[];
}[];
/**
 * すべてのチャンネルを取得する
 */
export const getChannels = async ({
  parentId,
  depth,
}: GetChannelsProps = {}): Promise<GetChannelsRes> => {
  const query: Record<string, string> = {};
  if (parentId != null) query.parent = parentId;
  if (depth != null) query.depth = String(depth);
  return fetcher.get<GetChannelsRes>(
    "/channels",
    Object.keys(query).length > 0 ? query : undefined,
  );
};

export type CreateChannelPros = {
  name: string;
  topic: string;
  parentId: string | null;
};
export type CreateChannelRes = {
  id: string;
};
/**
 * チャンネルを作成する
 */
export const createChannel = async ({
  name,
  topic,
  parentId,
}: CreateChannelPros): Promise<CreateChannelRes> => {
  return await fetcher.post<CreateChannelRes>(`/channels`, {
    name,
    topic,
    parentId,
  });
};

export type UpdateChannelNameProps = {
  id: string;
  name: string;
};
export type UpdateChannelNameRes = {
  name: string;
};
/**
 * チャンネル名を変更する
 */
export const updateChannelName = async ({
  id,
  name,
}: UpdateChannelNameProps): Promise<UpdateChannelNameRes> => {
  return await fetcher.put<UpdateChannelNameRes>(`/channels/${id}/name`, {
    name,
  });
};

export type UpdateChannelTopicProps = {
  id: string;
  topic: string;
};
export type UpdateChannelTopicRes = {
  topic: string;
};
/**
 * チャンネルトピックを変更する
 */
export const updateChannelTopic = async ({
  id,
  topic,
}: UpdateChannelTopicProps): Promise<UpdateChannelTopicRes> => {
  return await fetcher.put<UpdateChannelTopicRes>(`/channels/${id}/topic`, {
    topic,
  });
};

export type ArchiveChannelProps = {
  id: string;
};
export type ArchiveChannelRes = {};
/**
 * チャンネルをアーカイブする
 */
export const archiveChannel = async ({
  id,
}: ArchiveChannelProps): Promise<ArchiveChannelRes> => {
  return await fetcher.post<ArchiveChannelRes>(`/channels/${id}/archive`, {});
};

export type UnarchiveChannelProps = {
  id: string;
};
export type UnarchiveChannelRes = {};
/**
 * チャンネルのアーカイブを解除する
 */
export const unarchiveChannel = async ({
  id,
}: UnarchiveChannelProps): Promise<UnarchiveChannelRes> => {
  return await fetcher.delete<UnarchiveChannelRes>(`/channels/${id}/archive`);
};

export type UpdateParentChannelProps = {
  id: string;
  parentId: string | null;
};
export type UpdateParentChannelRes = {};
/**
 * 親チャンネルの変更
 */
export const updateParentChannel = async ({
  id,
  parentId,
}: UpdateParentChannelProps): Promise<UpdateParentChannelRes> => {
  return await fetcher.put<UpdateParentChannelRes>(`/channels/${id}/move`, {
    parentId,
  });
};
