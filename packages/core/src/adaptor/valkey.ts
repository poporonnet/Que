import { GlideClient } from "@valkey/valkey-glide";

// ToDo: クライアントを初期化したものを渡すようにしたい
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
