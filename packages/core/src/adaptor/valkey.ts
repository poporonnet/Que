import { GlideClient } from "@valkey/valkey-glide";

export const valkeyClient = await GlideClient.createClient({
  addresses: [
    {
      host: process.env.VALKEY_HOST ?? "localhost",
      port: Number(process.env.VALKEY_PORT ?? 6379),
    },
  ],
});
