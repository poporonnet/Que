import { n as createServerRpc, t as api } from "./api-2ZpfH1h9.js";
import { t as createServerFn } from "../server.js";
//#region src/features/sidebar/queries/getBookmarks.ts?tss-serverfn-split
var getBookmarksFactory = (_api) => async () => {
	return [{ name: "general" }, { name: "雑談" }];
};
var getBookmarksQuery_createServerFn_handler = createServerRpc({
	id: "cefbf5c9ea24bfea97f0768fe921c69995b441b734e923baa7d46b5749116ed2",
	name: "getBookmarksQuery",
	filename: "src/features/sidebar/queries/getBookmarks.ts"
}, (opts) => getBookmarksQuery.__executeServer(opts));
var getBookmarksQuery = createServerFn({ method: "GET" }).handler(getBookmarksQuery_createServerFn_handler, getBookmarksFactory(api));
//#endregion
export { getBookmarksQuery_createServerFn_handler };
