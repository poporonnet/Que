import { n as TSS_SERVER_FUNCTION } from "../server.js";
//#region \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
//#endregion
//#region ../../node_modules/.pnpm/@tanstack+start-server-core@1.169.9/node_modules/@tanstack/start-server-core/dist/esm/createServerRpc.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
//#endregion
//#region src/api/utils/urlBuilder.ts
var urlBuilder = (base) => (path, query) => {
	return `${base}${path}${query ? `?${new URLSearchParams(query)}` : ""}`;
};
//#endregion
//#region src/api/utils/fetcher.ts
var buildUrl = urlBuilder(process.env.API_URL);
var fetcher = {
	get: async (path) => {
		const url = buildUrl(path);
		return await (await fetch(url)).json();
	},
	post: async (path, data) => {
		const url = buildUrl(path);
		return await (await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		})).json();
	},
	put: async (path, data) => {
		const url = buildUrl(path);
		return await (await fetch(url, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data)
		})).json();
	},
	delete: async (path) => {
		const url = buildUrl(path);
		return await (await fetch(url, { method: "DELETE" })).json();
	}
};
//#endregion
//#region src/api/account.ts
var account_exports = /* @__PURE__ */ __exportAll({
	activateAccount: () => activateAccount,
	getAccount: () => getAccount,
	getAccounts: () => getAccounts,
	getAccountsOnlineStatus: () => getAccountsOnlineStatus,
	updateBio: () => updateBio,
	updateNickname: () => updateNickname
});
/**
* すべてのアカウントを取得する
*/
var getAccounts = async () => {
	return await fetcher.get("/accounts");
};
/**
* アカウントを取得する
*/
var getAccount = async ({ id }) => {
	return await fetcher.get(`/accounts/${id}`);
};
/**
* すべてのアカウントのオンライン状態を取得する
*/
var getAccountsOnlineStatus = async () => {
	return await fetcher.get("/accounts/online");
};
/**
* ログインアカウントのニックネームを変更する
*/
var updateNickname = async ({ nickname }) => {
	return await fetcher.put("/accounts/@me/nickname", { nickname });
};
/**
* ログインアカウントのBioを変更する
*/
var updateBio = async ({ bio }) => {
	return await fetcher.put("/accounts/@me/bio", { bio });
};
/**
* 仮登録中のログインアカウントを有効化する
*/
var activateAccount = async ({ name }) => {
	return await fetcher.post("/accounts/@me/activate", { name });
};
//#endregion
//#region src/api/channel.ts
var channel_exports = /* @__PURE__ */ __exportAll({
	getChannels: () => getChannels,
	postArchiveChannel: () => postArchiveChannel,
	postChannel: () => postChannel,
	postUnarchiveChannel: () => postUnarchiveChannel,
	updateChannelName: () => updateChannelName,
	updateChannelTopic: () => updateChannelTopic,
	updateParentChannel: () => updateParentChannel
});
/**
* すべてのチャンネルを取得する
*/
var getChannels = async ({ parent, depth }) => {
	const url = urlBuilder("")("/channels", {
		...parent != null && { parent },
		...depth != null && { depth: String(depth) }
	});
	return await fetcher.get(url);
};
/**
* チャンネルを作成する
*/
var postChannel = async ({ name, topic, parentId }) => {
	return await fetcher.post(`/channels`, {
		name,
		topic,
		parentId
	});
};
/**
* チャンネル名を変更する
*/
var updateChannelName = async ({ id, name }) => {
	return await fetcher.put(`/channels/${id}/name`, { name });
};
/**
* チャンネルトピックを変更する
*/
var updateChannelTopic = async ({ id, topic }) => {
	return await fetcher.put(`/channels/${id}/topic`, { topic });
};
/**
* チャンネルをアーカイブする
*/
var postArchiveChannel = async ({ id }) => {
	return await fetcher.post(`/channels/${id}/archive`, {});
};
/**
* チャンネルのアーカイブを解除する
*/
var postUnarchiveChannel = async ({ id }) => {
	return await fetcher.delete(`/channels/${id}/archive`);
};
/**
* 親チャンネルの変更
*/
var updateParentChannel = async ({ id, parentId }) => {
	return await fetcher.put(`/channels/${id}/move`, { parentId });
};
//#endregion
//#region src/api/message.ts
var message_exports = /* @__PURE__ */ __exportAll({
	createMessage: () => createMessage,
	deleteMessage: () => deleteMessage,
	editMessage: () => editMessage,
	getMessages: () => getMessages
});
/**
* チャンネルのメッセージを取得する
*/
var getMessages = async ({ channelId }) => {
	return await fetcher.get(`/channels/${channelId}/messages`);
};
/**
* メッセージを投稿する
*/
var createMessage = async ({ channelId, content }) => {
	return await fetcher.post(`/channels/${channelId}/messages`, { content });
};
/**
* メッセージを削除する
*/
var deleteMessage = async ({ channelId, messageId }) => {
	return await fetcher.delete(`/channels/${channelId}/messages/${messageId}`, {});
};
/**
* メッセージを更新する
*/
var editMessage = async ({ channelId, messageId, content }) => {
	return await fetcher.put(`/channels/${channelId}/messages/${messageId}`, { content });
};
//#endregion
//#region src/api/index.ts
var api = {
	...account_exports,
	...message_exports,
	...channel_exports
};
//#endregion
export { createServerRpc as n, api as t };
