import { Option, Result } from "@mikuroxina/mini-fn";
import { Hono } from "hono";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import { drizzleClient } from "#/adaptor/drizzle.js";
import {
  type AccountIdMiddlewareEnv,
  accountContextMiddleware,
} from "#/adaptor/middleware/accountContextMiddleware.js";
import {
  errorExample,
  errorResponseSchema,
} from "#/adaptor/validator/error.js";
import { DrizzleChannelRepository } from "#/channel/adaptor/drizzle/channelRepository.js";
import {
  archiveChannelRequestSchema,
  archiveChannelResponseSchema,
  channelIdSchema,
  createChannelRequestSchema,
  createChannelResponseSchema,
  type GetChannelsResponseItem,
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
import type { Channel, ChannelId } from "#/channel/model/channel.js";
import { ArchiveChannelService } from "#/channel/service/application/archive.js";
import { CreateChannelService } from "#/channel/service/application/create.js";
import { FetchChannelService } from "#/channel/service/application/fetchChannel.js";
import { UnarchiveChannelService } from "#/channel/service/application/unarchive.js";
import { UpdateChannelNameService } from "#/channel/service/application/updateName.js";
import { UpdateParentChannelService } from "#/channel/service/application/updateParentChannel.js";
import { UpdateChannelTopicService } from "#/channel/service/application/updateTopic.js";
import { idGenerator } from "#/id/idGenerator.js";

const app = new Hono<AccountIdMiddlewareEnv>();

const channelRepository = new DrizzleChannelRepository(drizzleClient);
const createChannelService = new CreateChannelService(
  idGenerator,
  channelRepository,
);
const fetchChannelService = new FetchChannelService(channelRepository);
const updateParentChannelService = new UpdateParentChannelService(
  channelRepository,
);
const unarchiveChannelService = new UnarchiveChannelService(channelRepository);

const updateChannelNameService = new UpdateChannelNameService(
  channelRepository,
);
const updateChannelTopicService = new UpdateChannelTopicService(
  channelRepository,
);
const archiveChannelService = new ArchiveChannelService(channelRepository);
const toParentKey = (id: Option.Option<ChannelId>): string =>
  Option.unwrapOr("")(id);

// childrenが必ず存在する方が扱いやすいので再定義しておく
type ChildrenTreeNode = GetChannelsResponseItem & {
  children: ChildrenTreeNode[];
};

const buildChannelTree = (
  channels: Channel[],
  parentChannelId: Option.Option<ChannelId>,
): GetChannelsResponseItem[] => {
  const nodeById = new Map<ChannelId, ChildrenTreeNode>(
    channels.map((channel) => [
      channel.getId(),
      {
        id: channel.getId(),
        name: channel.getName(),
        topic: channel.getTopic(),
        archived: channel.isArchived(),
        children: [],
      },
    ]),
  );

  const rootKey = toParentKey(parentChannelId);
  const roots: ChildrenTreeNode[] = [];

  for (const channel of channels) {
    // biome-ignore lint/style/noNonNullAssertion: 直前で全チャンネル分のノードを詰めたMapなので必ず存在する
    const node = nodeById.get(channel.getId())!;

    if (toParentKey(channel.getParentChannelId()) === rootKey) {
      roots.push(node);
      continue;
    }

    const parent = Option.isSome(channel.getParentChannelId())
      ? nodeById.get(Option.unwrap(channel.getParentChannelId()))
      : undefined;
    parent?.children.push(node);
  }

  return roots.map(omitEmptyChildren);
};

// childrenが空なら落とす
const omitEmptyChildren = (node: ChildrenTreeNode): GetChannelsResponseItem => {
  if (node.children.length === 0) {
    return {
      id: node.id,
      name: node.name,
      topic: node.topic,
      archived: node.archived,
    };
  }
  return { ...node, children: node.children.map(omitEmptyChildren) };
};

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
      404: {
        description: "指定した親チャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "PARENT_CHANNEL_NOT_FOUND",
              "Parent channel is not found.",
            ),
          },
        },
      },
    },
  }),
  validator("query", getChannelsQuerySchema),
  async (c) => {
    const { parent, depth } = c.req.valid("query");
    const parentChannelId: Option.Option<ChannelId> = parent
      ? Option.some(parent as ChannelId)
      : Option.none();

    const res = await fetchChannelService.fetchChannelTree({
      parentChannelId,
      depth: depth === undefined ? Option.none() : Option.some(depth),
    });
    if (Result.isErr(res)) {
      const error = Result.unwrapErr(res);
      if (error.message === "Channel not found") {
        return c.json(
          errorExample(
            "PARENT_CHANNEL_NOT_FOUND",
            "Parent channel is not found.",
          ),
          404,
        );
      }

      console.warn("[GET /channels] failed to fetch channels", error);
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json(buildChannelTree(Result.unwrap(res), parentChannelId));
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
              "Parent channel is not found.",
            ),
          },
        },
      },
      409: {
        description: "親チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "PARENT_CHANNEL_ARCHIVED",
              "Parent channel is archived.",
            ),
          },
        },
      },
      422: {
        description: "チャンネルの階層が深すぎる",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "CHANNEL_DEPTH_TOO_DEEP",
              "Channel depth is too deep.",
            ),
          },
        },
      },
      401: {
        description: "認証されていない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "UNAUTHORIZED",
              "Authentication is required.",
            ),
          },
        },
      },
      403: {
        description: "有効なアカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NOT_FOUND",
              "Active account is not found.",
            ),
          },
        },
      },
      500: {
        description: "内部エラー",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("INTERNAL_ERROR", "Internal server error."),
          },
        },
      },
    },
  }),
  accountContextMiddleware,
  validator("json", createChannelRequestSchema),
  async (c) => {
    const { name, topic, parentId } = c.req.valid("json");
    const result = await createChannelService.handle({
      actor: Option.unwrap(c.get("accountId")),
      name,
      topic,
      parentChannelId:
        parentId === null ? Option.none() : Option.some(parentId as ChannelId),
    });

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Channel not found") {
        return c.json(
          errorExample(
            "PARENT_CHANNEL_NOT_FOUND",
            "Parent channel is not found.",
          ),
          404,
        );
      }
      if (error.message === "Parent channel is archived") {
        return c.json(
          errorExample(
            "PARENT_CHANNEL_ARCHIVED",
            "Parent channel is archived.",
          ),
          409,
        );
      }
      if (error.message === "Channel depth exceeds maximum") {
        return c.json(
          errorExample("CHANNEL_DEPTH_TOO_DEEP", "Channel depth is too deep."),
          422,
        );
      }

      console.warn("[POST /channels] failed to create channel", error);
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({ id: Result.unwrap(result).getId() });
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
      404: {
        description: "チャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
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
                value: errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
              },
              CHANNEL_NAME_DUPLICATED: {
                value: errorExample(
                  "CHANNEL_NAME_DUPLICATED",
                  "Channel name is duplicated.",
                ),
              },
            },
          },
        },
      },
      401: {
        description: "認証されていない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "UNAUTHORIZED",
              "Authentication is required.",
            ),
          },
        },
      },
      403: {
        description: "有効なアカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NOT_FOUND",
              "Active account is not found.",
            ),
          },
        },
      },
      500: {
        description: "内部エラー",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("INTERNAL_ERROR", "Internal server error."),
          },
        },
      },
    },
  }),
  accountContextMiddleware,
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", updateChannelNameRequestSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { name } = c.req.valid("json");
    const result = await updateChannelNameService.handle({
      actor: Option.unwrap(c.get("accountId")),
      channelId: id as ChannelId,
      newName: name,
    });

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Channel not found") {
        return c.json(
          errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          404,
        );
      }
      if (error.message === "Channel is archived") {
        return c.json(
          errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
          409,
        );
      }
      if (error.message === "Channel name is duplicated") {
        return c.json(
          errorExample(
            "CHANNEL_NAME_DUPLICATED",
            "Channel name is duplicated.",
          ),
          409,
        );
      }

      console.warn("[PUT /channels/:id/name] failed to update name", error);
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({ name: Result.unwrap(result) });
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
      401: {
        description: "認証されていない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "UNAUTHORIZED",
              "Authentication is required.",
            ),
          },
        },
      },
      403: {
        description: "有効なアカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NOT_FOUND",
              "Active account is not found.",
            ),
          },
        },
      },
      404: {
        description: "チャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          },
        },
      },
      409: {
        description: "チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
          },
        },
      },
      500: {
        description: "内部エラー",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("INTERNAL_ERROR", "Internal server error."),
          },
        },
      },
    },
  }),
  accountContextMiddleware,
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", updateChannelTopicRequestSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { topic } = c.req.valid("json");
    const result = await updateChannelTopicService.handle({
      actor: Option.unwrap(c.get("accountId")),
      channelId: id as ChannelId,
      newTopic: topic,
    });

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Channel not found") {
        return c.json(
          errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          404,
        );
      }
      if (error.message === "Cannot update topic of an archived channel") {
        return c.json(
          errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
          409,
        );
      }

      console.warn("[PUT /channels/:id/topic] failed to update topic", error);
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({ topic });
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
      401: {
        description: "認証されていない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "UNAUTHORIZED",
              "Authentication is required.",
            ),
          },
        },
      },
      403: {
        description: "有効なアカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NOT_FOUND",
              "Active account is not found.",
            ),
          },
        },
      },
      404: {
        description: "チャンネルまたは親チャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            examples: {
              CHANNEL_NOT_FOUND: {
                value: errorExample(
                  "CHANNEL_NOT_FOUND",
                  "Channel is not found.",
                ),
              },
              PARENT_CHANNEL_NOT_FOUND: {
                value: errorExample(
                  "PARENT_CHANNEL_NOT_FOUND",
                  "Parent channel is not found.",
                ),
              },
            },
          },
        },
      },
      409: {
        description: "チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
          },
        },
      },
      422: {
        description: "移動先で階層が深くなりすぎる、または親指定が循環する",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            examples: {
              CHANNEL_DEPTH_TOO_DEEP: {
                value: errorExample(
                  "CHANNEL_DEPTH_TOO_DEEP",
                  "Channel depth is too deep.",
                ),
              },
              INVALID_PARENT_CHANNEL: {
                value: errorExample(
                  "INVALID_PARENT_CHANNEL",
                  "Invalid parent channel",
                ),
              },
            },
          },
        },
      },
      500: {
        description: "内部エラー",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("INTERNAL_ERROR", "Internal server error."),
          },
        },
      },
    },
  }),
  accountContextMiddleware,
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", updateParentChannelRequestSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const { parentId } = c.req.valid("json");
    const result = await updateParentChannelService.handle({
      actor: Option.unwrap(c.get("accountId")),
      channelId: id as ChannelId,
      newParentChannelId:
        parentId === null ? Option.none() : Option.some(parentId as ChannelId),
    });

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (
        error.message === "Channel is archived" ||
        error.message === "Parent channel is archived"
      ) {
        return c.json(
          errorExample("CHANNEL_ARCHIVED", "Channel is archived."),
          409,
        );
      }
      if (error.message === "Channel depth exceeds maximum") {
        return c.json(
          errorExample("CHANNEL_DEPTH_TOO_DEEP", "Channel depth is too deep."),
          422,
        );
      }
      if (
        error.message === "Cannot set channel itself as parent" ||
        error.message === "Cannot set a descendant channel as parent"
      ) {
        return c.json(
          errorExample(
            "INVALID_PARENT_CHANNEL",
            "Cannot set channel itself or a descendant channel as parent.",
          ),
          422,
        );
      }
      if (error.message === "Channel not found") {
        return c.json(
          errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          404,
        );
      }
      if (error.message === "Parent channel is not found") {
        return c.json(
          errorExample(
            "PARENT_CHANNEL_NOT_FOUND",
            "Parent channel is not found.",
          ),
          404,
        );
      }

      console.warn("[PUT /channels/:id/move] failed to move channel", error);
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({});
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
      404: {
        description: "チャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          },
        },
      },
      401: {
        description: "認証されていない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "UNAUTHORIZED",
              "Authentication is required.",
            ),
          },
        },
      },
      403: {
        description: "有効なアカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NOT_FOUND",
              "Active account is not found.",
            ),
          },
        },
      },
      500: {
        description: "内部エラー",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("INTERNAL_ERROR", "Internal server error."),
          },
        },
      },
    },
  }),
  accountContextMiddleware,
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", archiveChannelRequestSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const result = await archiveChannelService.handle(
      Option.unwrap(c.get("accountId")),
      id as ChannelId,
    );

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Channel not found") {
        return c.json(
          errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          404,
        );
      }

      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({});
  },
);

app.delete(
  "/:id/archive",
  describeRoute({
    description:
      "チャンネルのアーカイブを解除する。指定チャンネルを親に持つすべてのチャンネルのアーカイブも解除される。祖先チャンネルがアーカイブされている場合は解除できない。",
    operationId: "unarchiveChannel",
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
      401: {
        description: "認証されていない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "UNAUTHORIZED",
              "Authentication is required.",
            ),
          },
        },
      },
      403: {
        description: "有効なアカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NOT_FOUND",
              "Active account is not found.",
            ),
          },
        },
      },
      404: {
        description: "指定したチャンネルが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          },
        },
      },
      409: {
        description: "祖先チャンネルがアーカイブ済み",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ANCESTOR_CHANNEL_ARCHIVED",
              "Ancestor channel is archived.",
            ),
          },
        },
      },
      500: {
        description: "内部エラー",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("INTERNAL_ERROR", "Internal server error."),
          },
        },
      },
    },
  }),
  accountContextMiddleware,
  validator("param", v.object({ id: channelIdSchema })),
  validator("json", unarchiveChannelRequestSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const result = await unarchiveChannelService.handle(
      Option.unwrap(c.get("accountId")),
      id as ChannelId,
    );

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Channel not found") {
        return c.json(
          errorExample("CHANNEL_NOT_FOUND", "Channel is not found."),
          404,
        );
      }
      if (error.message === "Ancestor channel is archived") {
        return c.json(
          errorExample(
            "ANCESTOR_CHANNEL_ARCHIVED",
            "Ancestor channel is archived.",
          ),
          409,
        );
      }

      console.warn(
        "[DELETE /channels/:id/archive] failed to unarchive channel",
        error,
      );
      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({});
  },
);

export const channelRoutes = app;
