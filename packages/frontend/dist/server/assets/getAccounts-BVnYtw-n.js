import { n as createServerRpc, t as api } from "./api-2ZpfH1h9.js";
import { t as createServerFn } from "../server.js";
//#region src/features/sidebar/queries/getAccounts.ts?tss-serverfn-split
var getAccountsFactory = (api) => async () => {
	const [accounts, accountsOnlineStatus] = await Promise.all([api.getAccounts(), api.getAccountsOnlineStatus()]);
	const onlineStatusMap = new Map(accountsOnlineStatus.map((status) => [status.id, status.status]));
	return accounts.filter((account) => account.active).map((account) => ({
		id: account.id,
		name: account.name,
		nickname: account.nickname,
		status: onlineStatusMap.get(account.id) ?? "offline",
		icon: ""
	}));
};
var getAccountsQuery_createServerFn_handler = createServerRpc({
	id: "8e7390616082990b678a5d0b24a17ddde1748a6123309ab70a98cbb37bbe4388",
	name: "getAccountsQuery",
	filename: "src/features/sidebar/queries/getAccounts.ts"
}, (opts) => getAccountsQuery.__executeServer(opts));
var getAccountsQuery = createServerFn({ method: "GET" }).handler(getAccountsQuery_createServerFn_handler, () => getAccountsFactory(api)());
//#endregion
export { getAccountsQuery_createServerFn_handler };
