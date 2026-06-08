import { fetcher } from "./utils/fetcher";
import { urlBuilder } from "./utils/urlBuilder";

const channelBuildUrl = urlBuilder("/channels");

export type GetChannelsProps = {
  parent: string | null;
  depth: number | null;
};
export type GetChannelsRes = {
  id: string;
  name: string;
  topic: string;
  archived: boolean;
  children?: GetChannelsRes;
}[];
/**
 * すべてのチャンネルを取得する
 */
export const getChannels = async ({
  parent,
  depth,
}: GetChannelsProps): Promise<GetChannelsRes> => {
  const url = channelBuildUrl("", {
    ...(parent != null && { parent }),
    ...(depth != null && { depth: String(depth) }),
  });
  return await fetcher.get<GetChannelsRes>(url);
};

export type PostCreateChannelPros = {
  name: string;
  topic: string;
  parentId: string | null;
};
export type PostCreateChannelRes = {
  id: string;
};
/**
 * チャンネルを作成する
 */
export const postChannel = async ({
  name,
  topic,
  parentId,
}: PostCreateChannelPros): Promise<PostCreateChannelRes> => {
  return await fetcher.post<PostCreateChannelRes>(`/channels`, {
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

export type PostArchiveChannelProps = {
  id: string;
};
export type PostArchiveChannelRes = {};
/**
 * チャンネルをアーカイブする
 */
export const postArchiveChannel = async ({
  id,
}: PostArchiveChannelProps): Promise<PostArchiveChannelRes> => {
  return await fetcher.post<PostArchiveChannelRes>(
    `/channels/${id}/archive`,
    {},
  );
};

export type PostUnarchiveChannelProps = {
  id: string;
};
export type PostUnarchiveChannelRes = {};
/**
 * チャンネルのアーカイブを解除する
 */
export const postUnarchiveChannel = async ({
  id,
}: PostUnarchiveChannelProps): Promise<PostUnarchiveChannelRes> => {
  return await fetcher.delete<PostUnarchiveChannelRes>(
    `/channels/${id}/archive`,
  );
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
