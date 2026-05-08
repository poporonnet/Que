import { GlideClient } from "@valkey/valkey-glide";

export function createValkeyClient() {
  return GlideClient.createClient({
    addresses: [
      {
        host: process.env.VALKEY_HOST ?? "localhost",
        port: Number(process.env.VALKEY_PORT ?? 6379),
      },
    ],
  });
}
