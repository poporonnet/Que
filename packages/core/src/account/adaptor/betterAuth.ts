import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { Result } from "@mikuroxina/mini-fn";
import { betterAuth } from "better-auth";
import { fetchGitHubUser } from "#/account/adaptor/github.js";
import { registerAccountService } from "#/account/index.js";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { idGenerator } from "#/id/idGenerator.js";

const getEnv = (key: string): string => {
  const env = process.env[key];
  if (!env) throw new Error(`${key} is required.`);

  return env;
};

const gitHubClientId = getEnv("GITHUB_CLIENT_ID");
const gitHubClientSecret = getEnv("GITHUB_CLIENT_SECRET");
const gitHubOrg = getEnv("GITHUB_ORG");
const betterAuthUrl = getEnv("BETTER_AUTH_URL");
const betterAuthSecret = getEnv("BETTER_AUTH_SECRET");

export const betterAuthClient = betterAuth({
  baseURL: betterAuthUrl,
  secret: betterAuthSecret,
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
      clientId: gitHubClientId,
      clientSecret: gitHubClientSecret,
      scope: ["user:email", "read:org"],
      getUserInfo: async (token) => {
        if (!token.accessToken) return null;
        const userRes = await fetchGitHubUser(token.accessToken, gitHubOrg);
        const user = Result.unwrap(userRes);
        return user;
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await registerAccountService.handle(user.id);
        },
      },
    },
  },
  trustedOrigins: ["http://localhost:5173"],
});
