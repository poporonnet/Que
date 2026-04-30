import { drizzle } from "drizzle-orm/node-postgres";

if (!process.env.POSTGRES_URL) {
  throw new Error("POSTGRES_URL is required.");
}

export const drizzleClient = drizzle(process.env.POSTGRES_URL);
