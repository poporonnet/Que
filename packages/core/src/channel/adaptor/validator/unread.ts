import * as v from "valibot";

export const getUnreadChannelsResponseItemSchema = v.object({
  channelId: v.string(),
  messageId: v.string(),
});

export type GetUnreadChannelsResponseItem = v.InferOutput<
  typeof getUnreadChannelsResponseItemSchema
>;

export const getUnreadChannelsResponseSchema = v.array(
  getUnreadChannelsResponseItemSchema,
);

export type GetUnreadChannelsResponse = v.InferOutput<
  typeof getUnreadChannelsResponseSchema
>;
