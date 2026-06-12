import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { Result } from "@mikuroxina/mini-fn";
import { betterAuth } from "better-auth";
import type { GitHubUser } from "#/account/adaptor/github.js";
import { fetchGitHubUser } from "#/account/adaptor/github.js";
import { registerAccountService } from "#/account/index.js";
import type { PendingAccount } from "#/account/model/pendingAccount.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { idGenerator } from "#/id/idGenerator.js";

if (!process.env.GITHUB_CLIENT_ID)
  throw new Error("GITHUB_CLIENT_ID is required.");
if (!process.env.GITHUB_CLIENT_SECRET)
  throw new Error("GITHUB_CLIENT_SECRET is required.");
if (!process.env.GITHUB_ORG) throw new Error("GITHUB_ORG is required.");

export const betterAuthClient = betterAuth({
  database: drizzleAdapter(drizzleClient, {
    provider: "pg",
  }),
  user: {
    modelName: "auth_user",
  },
  session: {
    modelName: "auth_session",
  },
  account: {
    modelName: "auth_account",
  },
  verification: {
    modelName: "auth_verification",
  },
  advanced: {
    database: {
      generateId: () => idGenerator.encodeWithBase32(),
    },
  },
  socialProviders: {
    github: {
      enabled: true,
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      scope: ["user:email", "read:org"],
      getUserInfo: async (token) => {
        if (!token.accessToken) return null;
        const user = await fetchGitHubUser(
          token.accessToken,
          process.env.GITHUB_ORG ?? "",
        ).then(
          Result.unwrapOrElse<Error, GitHubUser>((e) => {
            throw e;
          }),
        );
        return { user: { ...user, emailVerified: true }, data: user };
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await registerAccountService.handle(user.id).then(
            Result.unwrapOrElse<Error, PendingAccount>((e) => {
              throw e;
            }),
          );
        },
      },
    },
  },
  trustedOrigins: ["http://localhost:5173"],
});
