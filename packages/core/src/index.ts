import { serve } from "@hono/node-server";
import { Scalar } from "@scalar/hono-api-reference";
import { Hono } from "hono";
import { openAPIRouteHandler } from "hono-openapi";
import { accountRoutes } from "#/account/adaptor/routes/account.js";
import { channelRoutes } from "#/channel/adaptor/routes/channel.js";
import { messageRoutes } from "#/channel/adaptor/routes/message.js";
import { unreadRoutes } from "#/channel/adaptor/routes/unread.js";
import { betterAuthClient } from "./account/adaptor/betterAuth.js";

const app = new Hono({ strict: false });

app.route("/channels", channelRoutes);
app.route("/channels/:channelId/messages", messageRoutes);
app.route("/accounts", accountRoutes);
app.route("/unreads", unreadRoutes);

app.get("/openapi.json", openAPIRouteHandler(app));
app.get("/reference", Scalar({ spec: { url: "/openapi.json" } }));

app.on(["GET", "POST"], "/auth/*", (c) => betterAuthClient.handler(c.req.raw));

serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3000) });
