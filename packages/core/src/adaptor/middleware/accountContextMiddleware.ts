import { Option } from "@mikuroxina/mini-fn";
import { and, eq, isNull } from "drizzle-orm";
import { createMiddleware } from "hono/factory";
import { betterAuthClient } from "#/account/adaptor/betterAuth.js";
import type { AccountId } from "#/account/model/account.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { errorExample } from "#/adaptor/validator/error.js";
import { account } from "#/db/schema/account.js";

type AccountIdMiddlewareEnv = {
  Variables: {
    accountId: Option.Option<AccountId>;
  };
};

/**
 * 認証ユーザーの AccountId を設定するミドルウェアを作成する。
 * @param options.requireLogin 未ログイン時に 401 を返すか
 */
export const createAccountContextMiddleware = (options: {
  requireLogin: boolean;
}) =>
  createMiddleware<AccountIdMiddlewareEnv>(async (c, next) => {
    const session = await betterAuthClient.api.getSession({
      headers: c.req.raw.headers,
    });

    if (!session) {
      if (options.requireLogin) {
        return c.json(
          errorExample("UNAUTHORIZED", "Authentication is required."),
          401,
        );
      }

      c.set("accountId", Option.none());
      await next();
      return;
    }

    const [row] = await drizzleClient
      .select({ id: account.id })
      .from(account)
      .where(
        and(
          eq(account.authUserId, session.user.id),
          isNull(account.deactivatedAt),
        ),
      )
      .limit(1);

    if (!row) {
      return c.json(
        errorExample("ACCOUNT_NOT_FOUND", "Active account is not found."),
        403,
      );
    }

    c.set("accountId", Option.some(row.id as AccountId));
    await next();
  });

export const accountContextMiddleware = createAccountContextMiddleware({
  requireLogin: true,
});
