import * as account from "./account";
import * as message from "./message";
import * as channel from "./channel"

export const api = { ...account, ...message, ...channel };

export type Api = typeof api;
