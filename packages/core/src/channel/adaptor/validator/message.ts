import * as v from "valibot";
import { createMessageArgsSchema } from "#/channel/model/message.js";

// Note: SnowflakeId を Base32 エンコードしたもの
// ToDo: idのスキーマは全部共通なのでどこかにまとめたい
export const messageIdSchema = v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/));

// GET /channels/{id}/messages

// Note: 1〜50 の範囲。デフォルト値は使用側で補う
const limitSchema = v.optional(
  v.pipe(
    v.string(),
    v.transform(Number),
    // Note: numberにできないNaNとInfinityを弾く
    v.finite(),
    v.integer(),
    v.minValue(1),
    v.maxValue(50),
  ),
);

export const getMessagesQuerySchema = v.union([
  v.strictObject({ before: messageIdSchema, limit: limitSchema }),
  v.strictObject({ after: messageIdSchema, limit: limitSchema }),
  v.strictObject({ limit: limitSchema }),
]);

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

// PUT /channels/{channelId}/messages/{messageId}

export const updateMessageRequestSchema = v.object({
  content: createMessageArgsSchema.entries.text,
});

export type UpdateMessageRequest = v.InferOutput<
  typeof updateMessageRequestSchema
>;

export const updateMessageResponseSchema = v.object({
  content: createMessageArgsSchema.entries.text,
});

export type UpdateMessageResponse = v.InferOutput<
  typeof updateMessageResponseSchema
>;

// DELETE /channels/{channelId}/messages/{messageId}

export const deleteMessageRequestSchema = v.object({});

export type DeleteMessageRequest = v.InferOutput<
  typeof deleteMessageRequestSchema
>;

export const deleteMessageResponseSchema = v.object({});

export type DeleteMessageResponse = v.InferOutput<
  typeof deleteMessageResponseSchema
>;
