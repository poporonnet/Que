import * as v from "valibot";
import { createChannelArgsSchema } from "#/channel/model/channel.js";

// Note: SnowflakeId を Base32 エンコードしたもの
export const channelIdSchema = v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/));

// GET /channels

export const getChannelsQuerySchema = v.object({
  parent: v.optional(channelIdSchema),
  // Note: 1〜5 の範囲。デフォルト値は使用側で補う
  depth: v.optional(
    v.pipe(
      v.string(),
      v.transform(Number),
      // Note: numberにできないNaNとInfinityを弾く
      v.finite(),
      v.integer(),
      v.minValue(1),
      v.maxValue(5),
    ),
  ),
});

export type GetChannelsQuery = v.InferOutput<typeof getChannelsQuerySchema>;

type GetChannelsResponseItemShape = {
  id: string;
  name: string;
  topic: string;
  archived: boolean;
  children?: GetChannelsResponseItemShape[];
};

export const getChannelsResponseItemSchema: v.GenericSchema<GetChannelsResponseItemShape> =
  v.object({
    id: v.string(),
    name: v.string(),
    topic: v.string(),
    archived: v.boolean(),
    children: v.optional(v.lazy(() => v.array(getChannelsResponseItemSchema))),
  });

// Note: 再帰する型は一度変数を通しておかないとうまく推論できない
export type GetChannelsResponseItem = v.InferOutput<
  typeof getChannelsResponseItemSchema
>;

export const getChannelsResponseSchema = v.array(getChannelsResponseItemSchema);

export type GetChannelsResponse = v.InferOutput<
  typeof getChannelsResponseSchema
>;

// POST /channels

export const createChannelRequestSchema = v.object({
  name: createChannelArgsSchema.entries.name,
  topic: createChannelArgsSchema.entries.topic,
  parentId: v.nullable(channelIdSchema),
});

export type CreateChannelRequest = v.InferOutput<
  typeof createChannelRequestSchema
>;

export const createChannelResponseSchema = v.object({
  id: v.string(),
});

export type CreateChannelResponse = v.InferOutput<
  typeof createChannelResponseSchema
>;

// PUT /channels/{id}/name

export const updateChannelNameRequestSchema = v.object({
  name: createChannelArgsSchema.entries.name,
});

export type UpdateChannelNameRequest = v.InferOutput<
  typeof updateChannelNameRequestSchema
>;

export const updateChannelNameResponseSchema = v.object({
  name: v.string(),
});

export type UpdateChannelNameResponse = v.InferOutput<
  typeof updateChannelNameResponseSchema
>;

// PUT /channels/{id}/topic

export const updateChannelTopicRequestSchema = v.object({
  topic: createChannelArgsSchema.entries.topic,
});

export type UpdateChannelTopicRequest = v.InferOutput<
  typeof updateChannelTopicRequestSchema
>;

export const updateChannelTopicResponseSchema = v.object({
  topic: v.string(),
});

export type UpdateChannelTopicResponse = v.InferOutput<
  typeof updateChannelTopicResponseSchema
>;

// PUT /channels/{id}/move

export const updateParentChannelRequestSchema = v.object({
  // Note: null の場合はルートチャンネルへ移動
  parentId: v.nullable(channelIdSchema),
});

export type UpdateParentChannelRequest = v.InferOutput<
  typeof updateParentChannelRequestSchema
>;

export const updateParentChannelResponseSchema = v.object({});

export type UpdateParentChannelResponse = v.InferOutput<
  typeof updateParentChannelResponseSchema
>;

// POST /channels/{id}/archive

export const archiveChannelRequestSchema = v.object({});

export type ArchiveChannelRequest = v.InferOutput<
  typeof archiveChannelRequestSchema
>;

export const archiveChannelResponseSchema = v.object({});

export type ArchiveChannelResponse = v.InferOutput<
  typeof archiveChannelResponseSchema
>;

// DELETE /channels/{id}/archive

export const unarchiveChannelRequestSchema = v.object({});

export type UnarchiveChannelRequest = v.InferOutput<
  typeof unarchiveChannelRequestSchema
>;

export const unarchiveChannelResponseSchema = v.object({});

export type UnarchiveChannelResponse = v.InferOutput<
  typeof unarchiveChannelResponseSchema
>;
