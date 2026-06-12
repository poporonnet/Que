import { n as createServerRpc, t as api } from "./api-2ZpfH1h9.js";
import { t as createServerFn } from "../server.js";
//#region src/features/sidebar/queries/getUnreadChannels.ts?tss-serverfn-split
var getUnreadChannelsFactory = (_api) => async () => {
	return [{ name: "雑談" }];
};
var getUnreadChannelsQuery_createServerFn_handler = createServerRpc({
	id: "f738641d5f506f2d2cce1e27cb67992086f312af1958cc70384e8f41f8761ca3",
	name: "getUnreadChannelsQuery",
	filename: "src/features/sidebar/queries/getUnreadChannels.ts"
}, (opts) => getUnreadChannelsQuery.__executeServer(opts));
var getUnreadChannelsQuery = createServerFn({ method: "GET" }).handler(getUnreadChannelsQuery_createServerFn_handler, getUnreadChannelsFactory(api));
//#endregion
export { getUnreadChannelsQuery_createServerFn_handler };
