import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "../server.js";
import { queryOptions } from "@tanstack/react-query";
//#region ../../node_modules/.pnpm/@tanstack+start-server-core@1.169.9/node_modules/@tanstack/start-server-core/dist/esm/createSsrRpc.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
//#endregion
//#region src/features/sidebar/queries/getAccounts.ts
var getAccountsQuery = createServerFn({ method: "GET" }).handler(createSsrRpc("8e7390616082990b678a5d0b24a17ddde1748a6123309ab70a98cbb37bbe4388"));
var getAccountsOptions = () => queryOptions({
	queryKey: ["accounts"],
	queryFn: getAccountsQuery
});
//#endregion
//#region src/features/sidebar/queries/getBookmarks.ts
var getBookmarksQuery = createServerFn({ method: "GET" }).handler(createSsrRpc("cefbf5c9ea24bfea97f0768fe921c69995b441b734e923baa7d46b5749116ed2"));
var getBookmarksOptions = () => queryOptions({
	queryKey: ["bookmarks"],
	queryFn: getBookmarksQuery
});
//#endregion
//#region src/features/sidebar/queries/getChannels.ts
var getChannelsQuery = createServerFn({ method: "GET" }).handler(createSsrRpc("a2c054a2c45e60c320a285183ead615b3928f3fe769c9b7e1efaadf498131ee2"));
var getChannelsOptions = () => queryOptions({
	queryKey: ["channels"],
	queryFn: getChannelsQuery
});
//#endregion
//#region src/features/sidebar/queries/getUnreadChannels.ts
var getUnreadChannelsQuery = createServerFn({ method: "GET" }).handler(createSsrRpc("f738641d5f506f2d2cce1e27cb67992086f312af1958cc70384e8f41f8761ca3"));
var getUnreadChannelsOptions = () => queryOptions({
	queryKey: ["unreadChannels"],
	queryFn: getUnreadChannelsQuery
});
//#endregion
export { createSsrRpc as a, getAccountsOptions as i, getChannelsOptions as n, getBookmarksOptions as r, getUnreadChannelsOptions as t };
