declare module "process" {
  global {
    namespace NodeJS {
      interface ProcessEnv {
        VALKEY_HOST?: string;
        VALKEY_PORT?: string;
        POSTGRES_URL?: string;
      }
    }
  }
}
