import { n as createServerRpc, t as api } from "./api-2ZpfH1h9.js";
import { t as createServerFn } from "../server.js";
//#region src/features/sidebar/queries/getChannels.ts?tss-serverfn-split
var getChannelsFactory = (_api) => async () => {
	return [{ name: "general" }];
};
var getChannelsQuery_createServerFn_handler = createServerRpc({
	id: "a2c054a2c45e60c320a285183ead615b3928f3fe769c9b7e1efaadf498131ee2",
	name: "getChannelsQuery",
	filename: "src/features/sidebar/queries/getChannels.ts"
}, (opts) => getChannelsQuery.__executeServer(opts));
var getChannelsQuery = createServerFn({ method: "GET" }).handler(getChannelsQuery_createServerFn_handler, getChannelsFactory(api));
//#endregion
export { getChannelsQuery_createServerFn_handler };
