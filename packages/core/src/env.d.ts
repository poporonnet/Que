declare module "process" {
  global {
    namespace NodeJS {
      interface ProcessEnv {
        VALKEY_HOST?: string;
        VALKEY_PORT?: string;
        POSTGRES_URL?: string;
        GITHUB_CLIENT_ID?: string;
        GITHUB_CLIENT_SECRET?: string;
        GITHUB_ORG?: string;
      }
    }
  }
}
