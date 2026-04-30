import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { drizzleClient } from "#/adaptor/drizzle.js";

export const betterAuthClient = betterAuth({
  database: drizzleAdapter(drizzleClient, {
    provider: "pg",
  }),
  socialProviders: {
    github: { // TODO: 正しいクレデンシャルを渡す
      enabled: true,
      clientId: "",
      clientSecret: "",
    },
  },
  trustedOrigins: ["http://localhost:5173"],
});
