import { Option } from "@mikuroxina/mini-fn";
import { and, eq, isNull } from "drizzle-orm";
import { defineMiddleware } from "hono/handler";
import { betterAuthClient } from "#/account/adaptor/betterAuth.js";
import type { AccountId } from "#/account/model/account.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { errorExample } from "#/adaptor/validator/error.js";
import { account } from "#/db/schema/account.js";

export type AccountIdMiddlewareEnv = {
  Variables: {
    accountId: Option.Option<AccountId>;
  };
};

/**
 * 認証情報を受け取ってアカウントIDを返す
 * @param options.requireLogin 未ログインユーザーのアクセスを拒否するか
 */
export const createAccountContextMiddleware = (options: {
  requireLogin: boolean;
}) =>
  defineMiddleware<AccountIdMiddlewareEnv>(async (c, next) => {
    const { headers, response: session } =
      await betterAuthClient.api.getSession({
        headers: c.req.raw.headers,
        returnHeaders: true,
      });
    for (const cookie of headers.getSetCookie()) {
      c.header("Set-Cookie", cookie, { append: true });
    }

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
