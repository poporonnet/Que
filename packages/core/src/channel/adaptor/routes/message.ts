import { Option, Result } from "@mikuroxina/mini-fn";
import { Hono } from "hono";
import type { BlankSchema } from "hono/types";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import type { AccountId } from "#/account/model/account.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { accountContextMiddleware } from "#/adaptor/middleware/accountContextMiddleware.js";
import {
  errorExample,
  errorResponseSchema,
} from "#/adaptor/validator/error.js";
import { DrizzleChannelRepository } from "#/channel/adaptor/drizzle/channelRepository.js";
import { DrizzleMessageRepository } from "#/channel/adaptor/drizzle/messageRepository.js";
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
import type { ChannelId } from "#/channel/model/channel.js";
import { PostMessageService } from "#/channel/service/application/postMessage.js";
import { idGenerator } from "#/id/idGenerator.js";

type MessageRouteEnv = {
  Variables: {
    accountId: Option.Option<AccountId>;
  };
};

const app = new Hono<MessageRouteEnv, BlankSchema, "/:channelId">();
const postMessageService = new PostMessageService(
  idGenerator,
  new DrizzleChannelRepository(drizzleClient),
  new DrizzleMessageRepository(drizzleClient),
);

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
  accountContextMiddleware,
  validator("param", v.object({ channelId: channelIdSchema })),
  validator("json", createMessageRequestSchema),
  async (c) => {
    const { channelId } = c.req.valid("param");
    const { content } = c.req.valid("json");
    const result = await postMessageService.handle({
      actor: Option.unwrap(c.get("accountId")),
      channelId: channelId as ChannelId,
      text: content,
    });

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Cannot post to an archived channel") {
        return c.json(
          errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
          409,
        );
      }

      console.warn(
        "[POST /channels/:channelId/messages] failed to post",
        error,
      );
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({ id: Result.unwrap(result).getId() });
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
