import { n as createServerRpc, t as api } from "./api-2ZpfH1h9.js";
import { t as createServerFn } from "../server.js";
import * as v from "valibot";
//#region src/features/message/queries/postMessage.ts?tss-serverfn-split
var postMessageQueryPropsSchema = v.object({
	channelId: v.string(),
	content: v.pipe(v.string(), v.trim(), v.nonEmpty())
});
var postMessageFactory = (api) => async ({ data }) => {
	return { id: (await api.createMessage({
		channelId: data.channelId,
		content: data.content
	})).id };
};
var postMessageQuery_createServerFn_handler = createServerRpc({
	id: "7c895dd25e2c4ea1318df15544f8f54ab827a9900dad613f15a3b3ea55d86835",
	name: "postMessageQuery",
	filename: "src/features/message/queries/postMessage.ts"
}, (opts) => postMessageQuery.__executeServer(opts));
var postMessageQuery = createServerFn({ method: "POST" }).inputValidator(postMessageQueryPropsSchema).handler(postMessageQuery_createServerFn_handler, postMessageFactory(api));
//#endregion
export { postMessageQuery_createServerFn_handler };
