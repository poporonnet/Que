import { drizzle } from "drizzle-orm/node-postgres";

export const drizzleClient = drizzle(process.env.POSTGRES_URL!);
