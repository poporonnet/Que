import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { drizzleClient } from "#/adaptor/drizzle.js";

export const auth = betterAuth({
  database: drizzleAdapter(drizzleClient, {
    provider: "pg",
  }),
});
