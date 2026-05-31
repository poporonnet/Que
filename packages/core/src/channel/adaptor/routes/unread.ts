import { Hono } from "hono";
import { describeRoute, resolver } from "hono-openapi";
import { getUnreadChannelsResponseSchema } from "#/channel/adaptor/validator/unread.js";

const app = new Hono();

app.get(
  "/",
  describeRoute({
    description:
      "未読メッセージが存在するチャンネル ID と、最後に読んだメッセージ ID を返す。",
    responses: {
      200: {
        description: "未読チャンネル一覧",
        content: {
          "application/json": {
            schema: resolver(getUnreadChannelsResponseSchema),
            example: [
              { channelId: "DB2263765436", messageId: "TG27635426543534" },
              { channelId: "KY326736", messageId: "NA26372653" },
            ],
          },
        },
      },
    },
  }),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

export const unreadRoutes = app;
