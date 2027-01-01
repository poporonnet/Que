import { Option, Result } from "@mikuroxina/mini-fn";
import { Hono } from "hono";
import { describeRoute, resolver, validator } from "hono-openapi";
import * as v from "valibot";
import { DrizzleAccountRepository } from "#/account/adaptor/drizzle/accountRepository.js";
import { DrizzleActivateAccountRepository } from "#/account/adaptor/drizzle/activateAccountRepository.js";
import { DrizzleInactiveAccountRepository } from "#/account/adaptor/drizzle/inactiveAccountRepository.js";
import { DrizzlePendingAccountRepository } from "#/account/adaptor/drizzle/pendingAccountRepository.js";
import {
  accountIdSchema,
  activateAccountRequestSchema,
  activateAccountResponseSchema,
  getAccountResponseSchema,
  getAccountsOnlineStatusResponseSchema,
  getAccountsResponseSchema,
  getMeResponseSchema,
  updateBioRequestSchema,
  updateBioResponseSchema,
  updateNicknameRequestSchema,
  updateNicknameResponseSchema,
} from "#/account/adaptor/validator/account.js";
import { Account, type AccountId } from "#/account/model/account.js";
import { ActivateAccountService } from "#/account/service/application/activate.js";
import { EditBioService } from "#/account/service/application/editBio.js";
import { EditNicknameService } from "#/account/service/application/editNickname.js";
import { FetchAccountService } from "#/account/service/application/fetch.js";
import { EnsureAccountNameUniqueDomainService } from "#/account/service/domain/ensureAccountNameUnique.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import {
  type AccountIdMiddlewareEnv,
  accountContextMiddleware,
} from "#/adaptor/middleware/accountContextMiddleware.js";
import {
  type PendingAccountIdMiddlewareEnv,
  pendingAccountContextMiddleware,
} from "#/adaptor/middleware/pendingAccountContextMiddleware.js";
import {
  errorExample,
  errorResponseSchema,
} from "#/adaptor/validator/error.js";

const app = new Hono<AccountIdMiddlewareEnv & PendingAccountIdMiddlewareEnv>();

const accountRepository = new DrizzleAccountRepository(drizzleClient);
const editBioService = new EditBioService(accountRepository);
const fetchAccountService = new FetchAccountService(
  accountRepository,
  new DrizzleInactiveAccountRepository(drizzleClient),
);
const editNicknameService = new EditNicknameService(accountRepository);

const activateAccountRepository = new DrizzleActivateAccountRepository(
  drizzleClient,
);
const activateAccountService = new ActivateAccountService(
  new DrizzlePendingAccountRepository(drizzleClient),
  new EnsureAccountNameUniqueDomainService(accountRepository),
  activateAccountRepository,
);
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
      404: {
        description: "アカウントが見つからない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("ACCOUNT_NOT_FOUND", "Account not found."),
          },
        },
      },
    },
  }),
  validator("param", v.object({ id: accountIdSchema })),
  async (c) => {
    const { id } = c.req.valid("param");
    const result = await fetchAccountService.fetchAccount({
      accountId: id as AccountId,
    });
    if (Result.isErr(result)) {
      return c.json(
        errorExample("ACCOUNT_NOT_FOUND", "Account not found."),
        404,
      );
    }

    const account = Result.unwrap(result);
    return c.json({
      id: account.getId(),
      name: account.getUsername(),
      nickname: Option.unwrapOr(account.getUsername())(account.getNickname()),
      bio: account.getBio(),
      active: account instanceof Account,
    });
  },
);

app.get(
  "/@me",
  describeRoute({
    description: "",
    responses: {
      200: {
        description: "",
        content: {
          "application/json": {
            schema: resolver(getMeResponseSchema),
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
      404: {
        description: "アカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample("ACCOUNT_NOT_FOUND", "Account is not found."),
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
  async (c) => {
    const accountIdRes = c.get("accountId");
    if (Option.isNone(accountIdRes)) {
      return c.json(
        errorExample("UNAUTHORIZED", "Authentication is required."),
        401,
      );
    }

    const accountId = Option.unwrap(accountIdRes);
    const accountRes = await fetchAccountService.fetchAccount({ accountId });
    if (Result.isErr(accountRes)) {
      return c.json(
        errorExample("ACCOUNT_NOT_FOUND", "Account is not found."),
        404,
      );
    }

    const account = Result.unwrap(accountRes);
    return c.json<v.InferOutput<typeof getMeResponseSchema>>({
      id: account.getId(),
      name: account.getUsername(),
      nickname: Option.unwrapOr(account.getUsername())(account.getNickname()),
      bio: account.getBio(),
      active: account instanceof Account,
    });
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
      400: {
        description: "アカウント名が不正",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "INVALID_ACCOUNT_NAME",
              "Invalid account name.",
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
        description: "仮登録アカウントが存在しない",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "PENDING_ACCOUNT_NOT_FOUND",
              "Pending account is not found.",
            ),
          },
        },
      },
      409: {
        description: "アカウント名が既に使用されている",
        content: {
          "application/json": {
            schema: resolver(errorResponseSchema),
            example: errorExample(
              "ACCOUNT_NAME_ALREADY_TAKEN",
              "Account name is already taken.",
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
  pendingAccountContextMiddleware,
  validator("json", activateAccountRequestSchema, (result, c) => {
    if (!result.success) {
      return c.json(
        errorExample("INVALID_ACCOUNT_NAME", "Invalid account name."),
        400,
      );
    }
  }),
  async (c) => {
    const { name } = c.req.valid("json");
    const result = await activateAccountService.handle(
      c.get("pendingAccountId"),
      name,
    );
    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "PendingAccount not found") {
        return c.json(
          errorExample(
            "PENDING_ACCOUNT_NOT_FOUND",
            "Pending account is not found.",
          ),
          403,
        );
      }
      if (error.message === "Account name already taken") {
        return c.json(
          errorExample(
            "ACCOUNT_NAME_ALREADY_TAKEN",
            "Account name is already taken.",
          ),
          409,
        );
      }

      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    const account = Result.unwrap(result);
    return c.json({ id: account.getId(), name: account.getUsername() });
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
  validator("json", updateNicknameRequestSchema),
  async (c) => {
    const { nickname } = c.req.valid("json");
    const result = await editNicknameService.handle(
      Option.unwrap(c.get("accountId")),
      nickname,
    );

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Account not found") {
        return c.json(
          errorExample("ACCOUNT_NOT_FOUND", "Active account is not found."),
          403,
        );
      }

      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({
      nickname: Option.unwrap(Result.unwrap(result).getNickname()),
    });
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
  validator("json", updateBioRequestSchema),
  async (c) => {
    const { bio } = c.req.valid("json");
    const result = await editBioService.handle(
      Option.unwrap(c.get("accountId")),
      bio,
    );

    if (Result.isErr(result)) {
      const error = Result.unwrapErr(result);
      if (error.message === "Account not found") {
        return c.json(
          errorExample("ACCOUNT_NOT_FOUND", "Active account is not found."),
          403,
        );
      }

      return c.json(
        errorExample("INTERNAL_ERROR", "Internal server error."),
        500,
      );
    }

    return c.json({ bio: Result.unwrap(result).getBio() });
  },
);

export const accountRoutes = app;
