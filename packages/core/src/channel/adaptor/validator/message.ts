import * as v from "valibot";
import { createMessageArgsSchema } from "#/channel/model/message.js";
import { channelIdSchema } from "./channel.js";

// Note: SnowflakeId を Base32 エンコードしたもの
// ToDo: idのスキーマは全部共通なのでどこかにまとめたい
export const messageIdSchema = v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/));

// GET /channels/{id}/messages

// Note: before と after は同時指定不可。この制約はスキーマでは表現できないため、
//       使用側（ルートハンドラ等）で別途バリデーションを行うこと。
export const getMessagesQuerySchema = v.object({
  before: v.optional(messageIdSchema),
  after: v.optional(messageIdSchema),
  // Note: 1〜50 の範囲。デフォルト値は使用側で補う
  limit: v.optional(
    v.pipe(
      v.string(),
      v.transform(Number),
      // Note: numberにできないNaNとInfinityを弾く
      v.finite(),
      v.integer(),
      v.minValue(1),
      v.maxValue(50),
    ),
  ),
});

export type GetMessagesQuery = v.InferOutput<typeof getMessagesQuerySchema>;

export const getMessagesResponseItemSchema = v.object({
  id: v.string(),
  content: v.string(),
  authorId: v.string(),
  channelId: v.string(),
  // Note: ISO 8601 形式 (UTC)
  createdAt: v.pipe(v.string(), v.isoTimestamp()),
  // Note: 未編集の場合は null
  updatedAt: v.nullable(v.pipe(v.string(), v.isoTimestamp())),
});

export type GetMessagesResponseItem = v.InferOutput<
  typeof getMessagesResponseItemSchema
>;

export const getMessagesResponseSchema = v.array(getMessagesResponseItemSchema);

export type GetMessagesResponse = v.InferOutput<
  typeof getMessagesResponseSchema
>;

// POST /channels/{id}/messages

// Note: APIでは "content" フィールドだが、ドメインモデルでは "text" として扱う。
//       変換はサービス層の責務とする。
export const createMessageRequestSchema = v.object({
  content: createMessageArgsSchema.entries.text,
});

export type CreateMessageRequest = v.InferOutput<
  typeof createMessageRequestSchema
>;

export const createMessageResponseSchema = v.object({
  id: v.string(),
});

export type CreateMessageResponse = v.InferOutput<
  typeof createMessageResponseSchema
>;

// DELETE /channels/{channelId}/messages/{messageId}

export const deleteMessageParamsSchema = v.object({
  channelId: channelIdSchema,
  messageId: messageIdSchema,
});

export type DeleteMessageParams = v.InferOutput<
  typeof deleteMessageParamsSchema
>;

export const deleteMessageResponseSchema = v.object({});

export type DeleteMessageResponse = v.InferOutput<
  typeof deleteMessageResponseSchema
>;
