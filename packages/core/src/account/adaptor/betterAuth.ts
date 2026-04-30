import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { drizzleClient } from "#/adaptor/drizzle.js";
import { idGenerator } from "#/id/idGenerator.js";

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
      // TODO: 正しいクレデンシャルを渡す
      enabled: true,
      clientId: "",
      clientSecret: "",
    },
  },
  trustedOrigins: ["http://localhost:5173"],
});
