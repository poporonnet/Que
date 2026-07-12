import * as account from "./account";
import * as channel from "./channel";
import * as message from "./message";

export const api = { ...account, ...message, ...channel };

export type Api = typeof api;
