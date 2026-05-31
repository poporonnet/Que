import { Hono } from "hono";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import {
  errorExample,
  errorResponseSchema,
} from "#/adaptor/validator/error.js";
import {
  archiveChannelRequestSchema,
  archiveChannelResponseSchema,
  channelIdSchema,
  createChannelRequestSchema,
  createChannelResponseSchema,
  getChannelsQuerySchema,
  getChannelsResponseSchema,
  unarchiveChannelRequestSchema,
  unarchiveChannelResponseSchema,
  updateChannelNameRequestSchema,
  updateChannelNameResponseSchema,
  updateChannelTopicRequestSchema,
  updateChannelTopicResponseSchema,
  updateParentChannelRequestSchema,
  updateParentChannelResponseSchema,
} from "#/channel/adaptor/validator/channel.js";

const app = new Hono();

app.get(
  "/",
  describeRoute({
    description: "チャンネルを一括取得する。",
    responses: {
      200: {
        description: "チャンネル一覧",
        content: {
          "application/json": {
            schema: resolver(getChannelsResponseSchema),
            example: [
              {
                id: "AAAA33884568",
                name: "general",
                topic: "",
                archived: false,
                children: [
                  {
                    id: "AAAA33884572",
                    name: "meeting",
                    topic: "",
                    archived: false,
                  },
                ],
              },
            ],
          },
        },
      },
    },
  }),
  validator("query", getChannelsQuerySchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.post(
  "/",
  describeRoute({
    description: "チャンネルを作成する。",
    responses: {
      200: {
        description: "作成されたチャンネル",
        content: {
          "application/json": {
            schema: resolver(createChannelResponseSchema),
            example: { id: "AAAA33884652" },
          },
        },
      },
      404: {
        description: "指定した親チャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "PARENT_CHANNEL_NOT_FOUND",
              "指定した親チャンネルが存在しない",
            ),
          },
        },
      },
    },
  }),
  validator("json", createChannelRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.put(
  "/:id/name",
  describeRoute({
    description: "チャンネル名を変更する。",
    responses: {
      200: {
        description: "更新後のチャンネル名",
        content: {
          "application/json": {
            schema: resolver(updateChannelNameResponseSchema),
            example: { name: "times" },
          },
        },
      },
      409: {
        description:
          "チャンネルがアーカイブ済み、または同名のチャンネルが既に存在する",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            examples: {
              CHANNEL_ARCHIVED: {
                value: errorExample(
                  "CHANNEL_ARCHIVED",
                  "チャンネルがアーカイブ済み",
                ),
              },
              CHANNEL_NAME_DUPLICATED: {
                value: errorExample(
                  "CHANNEL_NAME_DUPLICATED",
                  "同名のチャンネルが既に存在する",
                ),
              },
            },
          },
        },
      },
    },
  }),
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", updateChannelNameRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.put(
  "/:id/topic",
  describeRoute({
    description: "チャンネルトピックを変更する。",
    responses: {
      200: {
        description: "更新後のチャンネルトピック",
        content: {
          "application/json": {
            schema: resolver(updateChannelTopicResponseSchema),
            example: { topic: "topic" },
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
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", updateChannelTopicRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.put(
  "/:id/move",
  describeRoute({
    description: "親チャンネルを変更する。parentId: null でルートに移動。",
    responses: {
      200: {
        description: "更新結果",
        content: {
          "application/json": {
            schema: resolver(updateParentChannelResponseSchema),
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
      422: {
        description: "移動先で階層が深くなりすぎる",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "CHANNEL_DEPTH_TOO_DEEP",
              "移動先で階層が深くなりすぎる",
            ),
          },
        },
      },
    },
  }),
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", updateParentChannelRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.post(
  "/:id/archive",
  describeRoute({
    description:
      "チャンネルをアーカイブする。子孫チャンネルも同時にアーカイブされる。部分的にアーカイブしたい場合は先に updateParentChannel で子チャンネルを付け替える。",
    responses: {
      200: {
        description: "アーカイブ結果",
        content: {
          "application/json": {
            schema: resolver(archiveChannelResponseSchema),
            example: {},
          },
        },
      },
    },
  }),
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", archiveChannelRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.delete(
  "/:id/archive",
  describeRoute({
    description:
      "チャンネルのアーカイブを解除する。指定チャンネルを親に持つすべてのチャンネルのアーカイブも解除される。",
    responses: {
      200: {
        description: "アーカイブ解除結果",
        content: {
          "application/json": {
            schema: resolver(unarchiveChannelResponseSchema),
            example: {},
          },
        },
      },
    },
  }),
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", unarchiveChannelRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

export const channelRoutes = app;
