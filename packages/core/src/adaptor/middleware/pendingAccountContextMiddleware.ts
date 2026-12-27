import { eq } from "drizzle-orm";
import { defineMiddleware } from "hono/handler";
import { betterAuthClient } from "#/account/adaptor/betterAuth.js";
import type { PendingAccountId } from "#/account/model/pendingAccount.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { errorExample } from "#/adaptor/validator/error.js";
import { pendingAccount } from "#/db/schema/account.js";

export type PendingAccountIdMiddlewareEnv = {
  Variables: {
    pendingAccountId: PendingAccountId;
  };
};

/**
 * 認証情報を受け取って仮登録アカウントIDを返す
 */
export const pendingAccountContextMiddleware =
  defineMiddleware<PendingAccountIdMiddlewareEnv>(async (c, next) => {
    const { headers, response: session } =
      await betterAuthClient.api.getSession({
        headers: c.req.raw.headers,
        returnHeaders: true,
      });
    for (const cookie of headers.getSetCookie()) {
      c.header("Set-Cookie", cookie, { append: true });
    }

    if (!session) {
      return c.json(
        errorExample("UNAUTHORIZED", "Authentication is required."),
        401,
      );
    }

    const [row] = await drizzleClient
      .select({ id: pendingAccount.id })
      .from(pendingAccount)
      .where(eq(pendingAccount.authUserId, session.user.id))
      .limit(1);

    if (!row) {
      return c.json(
        errorExample(
          "PENDING_ACCOUNT_NOT_FOUND",
          "Pending account is not found.",
        ),
        403,
      );
    }

    c.set("pendingAccountId", row.id);
    await next();
  });
