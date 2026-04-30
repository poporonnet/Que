declare module "process" {
  global {
    namespace NodeJS {
      interface ProcessEnv {
        VALKEY_HOST?: string;
        POSTGRES_URL?: string;
      }
    }
  }
}
