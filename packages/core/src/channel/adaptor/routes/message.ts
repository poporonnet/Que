import { Hono } from "hono";
import type { BlankEnv, BlankSchema } from "hono/types";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import {
  errorExample,
  errorResponseSchema,
} from "#/adaptor/validator/error.js";
import { channelIdSchema } from "#/channel/adaptor/validator/channel.js";
import {
  createMessageRequestSchema,
  createMessageResponseSchema,
  deleteMessageRequestSchema,
  deleteMessageResponseSchema,
  getMessagesQuerySchema,
  getMessagesResponseSchema,
  messageIdSchema,
  updateMessageRequestSchema,
  updateMessageResponseSchema,
} from "#/channel/adaptor/validator/message.js";

const app = new Hono<BlankEnv, BlankSchema, "/:channelId">();

app.get(
  "/",
  describeRoute({
    description:
      "チャンネルのメッセージを取得する。結果は時系列順（旧→新、時刻昇順）にソートされる。",
    responses: {
      200: {
        description: "メッセージ一覧",
        content: {
          "application/json": {
            schema: resolver(getMessagesResponseSchema),
            example: [
              {
                id: "AA139384",
                content: "hello\nworld!",
                authorId: "BA38493",
                channelId: "AAA24983829J3",
                createdAt: "2026-05-06T01:37:00.000Z",
                updatedAt: null,
              },
            ],
          },
        },
      },
    },
  }),
  validator("param", v.object({ channelId: channelIdSchema })),
  validator("query", getMessagesQuerySchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.post(
  "/",
  describeRoute({
    description: "メッセージを投稿する。",
    responses: {
      200: {
        description: "作成されたメッセージ",
        content: {
          "application/json": {
            schema: resolver(createMessageResponseSchema),
            example: { id: "AAAA33884592" },
          },
        },
      },
      409: {
        description: "チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "CHANNEL_ARCHIVED",
              "チャンネルがアーカイブ済み",
            ),
          },
        },
      },
    },
  }),
  validator("param", v.object({ channelId: channelIdSchema })),
  validator("json", createMessageRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.put(
  "/:messageId",
  describeRoute({
    description: "メッセージを編集する。",
    responses: {
      200: {
        description: "編集後のメッセージ",
        content: {
          "application/json": {
            schema: resolver(updateMessageResponseSchema),
            example: { content: "" },
          },
        },
      },
      409: {
        description: "チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "CHANNEL_ARCHIVED",
              "チャンネルがアーカイブ済み",
            ),
          },
        },
      },
    },
  }),
  validator(
    "param",
    v.object({ channelId: channelIdSchema, messageId: messageIdSchema }),
  ),
  validator("json", updateMessageRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.delete(
  "/:messageId",
  describeRoute({
    description: "メッセージを削除する。",
    responses: {
      200: {
        description: "削除結果",
        content: {
          "application/json": {
            schema: resolver(deleteMessageResponseSchema),
            example: {},
          },
        },
      },
      409: {
        description: "チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "CHANNEL_ARCHIVED",
              "チャンネルがアーカイブ済み",
            ),
          },
        },
      },
    },
  }),
  validator(
    "param",
    v.object({ channelId: channelIdSchema, messageId: messageIdSchema }),
  ),
  validator("json", deleteMessageRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

export const messageRoutes = app;
