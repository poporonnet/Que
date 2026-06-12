import { i as getAccountsOptions, n as getChannelsOptions, r as getBookmarksOptions, t as getUnreadChannelsOptions } from "./getUnreadChannels-BV-pV91p.js";
import { HeadContent, Scripts, createFileRoute, createRootRouteWithContext, createRouter, lazyRouteComponent } from "@tanstack/react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { QueryClient } from "@tanstack/react-query";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { ColorSchemeScript, MantineProvider, createTheme, mantineHtmlProps } from "@mantine/core";
//#region src/theme.ts
var theme = createTheme({});
//#endregion
//#region ../../node_modules/.pnpm/@mantine+core@9.3.0_@mantine+hooks@9.3.0_react@19.2.7__@types+react@19.2.16_react-dom@19.2.7_react@19.2.7__react@19.2.7/node_modules/@mantine/core/styles.css?url
var styles_default = "/assets/styles-D4J777W4.css";
//#endregion
//#region src/routes/__root.tsx
var Route$1 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Que" }
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}]
	}),
	shellComponent: RootDocument
});
function RootDocument({ children }) {
	return /* @__PURE__ */ jsxs("html", {
		lang: "ja",
		...mantineHtmlProps,
		children: [/* @__PURE__ */ jsxs("head", { children: [/* @__PURE__ */ jsx(HeadContent, {}), /* @__PURE__ */ jsx(ColorSchemeScript, {})] }), /* @__PURE__ */ jsxs("body", { children: [/* @__PURE__ */ jsx(MantineProvider, {
			theme,
			children
		}), /* @__PURE__ */ jsx(Scripts, {})] })]
	});
}
//#endregion
//#region src/routes/index.tsx
var $$splitComponentImporter = () => import("./routes-ClV010qu.js");
//#endregion
//#region src/routeTree.gen.ts
var rootRouteChildren = { IndexRoute: createFileRoute("/")({
	loader: async ({ context }) => {
		await Promise.all([
			context.queryClient.ensureQueryData(getUnreadChannelsOptions()),
			context.queryClient.ensureQueryData(getBookmarksOptions()),
			context.queryClient.ensureQueryData(getAccountsOptions()),
			context.queryClient.ensureQueryData(getChannelsOptions())
		].map((promise) => promise.catch((error) => console.error(error))));
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
}).update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$1
}) };
var routeTree = Route$1._addFileChildren(rootRouteChildren)._addFileTypes();
//#endregion
//#region src/router.tsx
function getRouter() {
	const queryClient = new QueryClient();
	const router = createRouter({
		routeTree,
		scrollRestoration: true,
		context: { queryClient },
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0
	});
	setupRouterSsrQueryIntegration({
		router,
		queryClient
	});
	return router;
}
//#endregion
export { getRouter };
