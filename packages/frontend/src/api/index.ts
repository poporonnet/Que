import * as account from "./account";
import * as message from "./message";

export const api = { ...account, ...message };

export type Api = typeof api;
