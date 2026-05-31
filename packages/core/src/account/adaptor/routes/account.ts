import { Hono } from "hono";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import {
  accountIdSchema,
  activateAccountRequestSchema,
  activateAccountResponseSchema,
  getAccountResponseSchema,
  getAccountsOnlineStatusResponseSchema,
  getAccountsResponseSchema,
  updateBioRequestSchema,
  updateBioResponseSchema,
  updateNicknameRequestSchema,
  updateNicknameResponseSchema,
} from "#/account/adaptor/validator/account.js";

const app = new Hono();

app.get(
  "/",
  describeRoute({
    description:
      "全アカウントを取得する。active および inactive なアカウントのみ含まれる（pending は含まれない）。",
    responses: {
      200: {
        description: "アカウント一覧",
        content: {
          "application/json": {
            schema: resolver(getAccountsResponseSchema),
            example: [
              {
                id: "AAAA33884574",
                name: "Que",
                nickname: "Que",
                active: true,
              },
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

app.get(
  "/online",
  describeRoute({
    description:
      "全アカウントのオンライン状態を返す。無効化済みまたは有効化されていないアカウントは含まれない。",
    responses: {
      200: {
        description: "アカウントのオンライン状態一覧",
        content: {
          "application/json": {
            schema: resolver(getAccountsOnlineStatusResponseSchema),
            example: [
              { id: "AAA2374636=", status: "online" },
              { id: "AAA437654732=", status: "busy" },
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

app.get(
  "/:id",
  describeRoute({
    description:
      "アカウントを取得する。active および inactive なアカウントのみ取得できる（pending は含まれない）。",
    responses: {
      200: {
        description: "アカウント",
        content: {
          "application/json": {
            schema: resolver(getAccountResponseSchema),
            example: {
              id: "AAAA33884574",
              name: "Que",
              nickname: "Que",
              bio: "Hello, world",
              active: true,
            },
          },
        },
      },
    },
  }),
  validator("param", v.object({ id: accountIdSchema })),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.post(
  "/@me/activate",
  describeRoute({
    description:
      "仮登録アカウントを有効化する。無効化されたアカウントの復活にはこのエンドポイントを使用しない。",
    responses: {
      200: {
        description: "有効化されたアカウント",
        content: {
          "application/json": {
            schema: resolver(activateAccountResponseSchema),
            example: { id: "AAAA33884574", name: "Kyoto" },
          },
        },
      },
    },
  }),
  validator("json", activateAccountRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.put(
  "/@me/nickname",
  describeRoute({
    description: "ニックネームを変更する。",
    responses: {
      200: {
        description: "更新後のニックネーム",
        content: {
          "application/json": {
            schema: resolver(updateNicknameResponseSchema),
            example: { nickname: "Poporon" },
          },
        },
      },
    },
  }),
  validator("json", updateNicknameRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

app.put(
  "/@me/bio",
  describeRoute({
    description: "アカウントの bio（自己紹介）を編集する。",
    responses: {
      200: {
        description: "更新後の自己紹介",
        content: {
          "application/json": {
            schema: resolver(updateBioResponseSchema),
            example: { bio: "Hello world" },
          },
        },
      },
    },
  }),
  validator("json", updateBioRequestSchema),
  async (_c) => {
    throw new Error("Not implemented");
  },
);

export const accountRoutes = app;
