import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "que",
    compatibilityDate: "2026-12-17",
    entrypoint: "@tanstack/react-server/server-entry",
    env: {
      API_URL: bindings.text(process.env.API_URL ?? ""),
    },
  },
});
