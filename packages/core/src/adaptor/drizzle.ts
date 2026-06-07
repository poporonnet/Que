import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "#/db/schema.js";

if (!process.env.POSTGRES_URL) {
  throw new Error("POSTGRES_URL is required.");
}

export type DrizzleClient = typeof drizzleClient;
export const drizzleClient = drizzle(process.env.POSTGRES_URL, { schema });
