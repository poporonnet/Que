import { t as createServerFn } from "../server.js";
import { a as createSsrRpc, i as getAccountsOptions, n as getChannelsOptions, r as getBookmarksOptions, t as getUnreadChannelsOptions } from "./getUnreadChannels-BV-pV91p.js";
import { Suspense, useCallback, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import * as v from "valibot";
import { mutationOptions, useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { Accordion, ActionIcon, AppShell, Avatar, Box, Button, Divider, Group, Indicator, Loader, Paper, ScrollArea, Stack, Text, Textarea, ThemeIcon, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { ErrorBoundary } from "react-error-boundary";
import { IconChevronsLeft, IconChevronsRight, IconHash, IconHome, IconSearch, IconSettings } from "@tabler/icons-react";
//#region src/ui/message/MessageInputUI.tsx
var MessageInputUI = ({ message, channelName, onMessageChange, onSubmit, errorMessage }) => {
	const placeholder = `${channelName} への投稿`;
	const ariaLabel = `${channelName} へメッセージを入力`;
	const onKeyDown = (e) => {
		if (e.key !== "Enter" || e.shiftKey) return;
		if (e.nativeEvent.isComposing) return;
		e.preventDefault();
		onSubmit();
	};
	return /* @__PURE__ */ jsx(Textarea, {
		w: "100%",
		"aria-label": ariaLabel,
		autosize: true,
		maxRows: 10,
		value: message,
		onChange: (e) => onMessageChange(e.currentTarget.value),
		onKeyDown,
		placeholder,
		error: errorMessage
	});
};
//#endregion
//#region src/features/message/queries/postMessage.ts
var postMessageQueryPropsSchema = v.object({
	channelId: v.string(),
	content: v.pipe(v.string(), v.trim(), v.nonEmpty())
});
var postMessageQuery = createServerFn({ method: "POST" }).inputValidator(postMessageQueryPropsSchema).handler(createSsrRpc("7c895dd25e2c4ea1318df15544f8f54ab827a9900dad613f15a3b3ea55d86835"));
var postMessageOptions = () => mutationOptions({ mutationFn: postMessageQuery });
//#endregion
//#region src/features/message/components/MessageInput.tsx
var MessageInput = ({ channel }) => {
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const messages = useMutation(postMessageOptions());
	const onSubmit = async () => {
		if (!message) return;
		messages.mutate({ data: {
			channelId: channel.id,
			content: message
		} }, { onSuccess: () => setMessage("") });
	};
	return /* @__PURE__ */ jsx(MessageInputUI, {
		message,
		onMessageChange: (message) => {
			setMessage(message);
			setError("");
		},
		onSubmit,
		channelName: channel.name,
		errorMessage: error
	});
};
var SectionsUI_module_default = { scrollbar: "_scrollbar_mdoq5_1" };
//#endregion
//#region src/ui/sidebar/SectionsUI.tsx
var SectionsUI = ({ defaultValue, children }) => /* @__PURE__ */ jsx(ScrollArea, {
	type: "auto",
	classNames: { scrollbar: SectionsUI_module_default.scrollbar },
	children: /* @__PURE__ */ jsx(Accordion, {
		variant: "unstyled",
		order: 3,
		multiple: true,
		chevronPosition: "left",
		defaultValue,
		children
	})
});
//#endregion
//#region src/ui/sidebar/SectionUI.tsx
var SectionUI = ({ title, children }) => /* @__PURE__ */ jsxs(Accordion.Item, {
	value: title,
	children: [/* @__PURE__ */ jsx(Accordion.Control, {
		c: "white",
		fz: "xs",
		children: title
	}), /* @__PURE__ */ jsx(Accordion.Panel, { children })]
}, title);
var SidebarUI_module_default = {
	container: "_container_h5swr_1",
	slot: "_slot_h5swr_6"
};
//#endregion
//#region src/ui/sidebar/SidebarUI.tsx
var SidebarUI = ({ width, accountName, accountIcon, expanded, toggleExpand, onClickSearch, onClickHome, onClickSettings, children }) => /* @__PURE__ */ jsx(Paper, {
	radius: "sm",
	bg: "#444444",
	c: "white",
	p: "0.5rem",
	h: "100%",
	w: width,
	className: SidebarUI_module_default.container,
	children: /* @__PURE__ */ jsxs(Stack, {
		gap: 0,
		h: "100%",
		align: "left",
		children: [
			/* @__PURE__ */ jsxs(Stack, {
				gap: "0.5rem",
				align: "left",
				children: [
					/* @__PURE__ */ jsx(ActionIcon, {
						onClick: toggleExpand,
						variant: "transparent",
						c: "white",
						bd: 0,
						ml: -1,
						"aria-label": expanded ? "Collapse" : "Expand",
						children: expanded ? /* @__PURE__ */ jsx(IconChevronsLeft, { size: "2rem" }) : /* @__PURE__ */ jsx(IconChevronsRight, { size: "2rem" })
					}),
					/* @__PURE__ */ jsx(ActionIcon, {
						onClick: onClickSearch,
						variant: "transparent",
						c: "white",
						bd: 0,
						"aria-label": "Search",
						children: /* @__PURE__ */ jsx(IconSearch, {})
					}),
					/* @__PURE__ */ jsx(Button, {
						onClick: onClickHome,
						variant: "transparent",
						c: "white",
						justify: "left",
						bd: 0,
						p: 0,
						h: "1.75rem",
						children: /* @__PURE__ */ jsxs(Group, {
							gap: "0.5rem",
							wrap: "nowrap",
							children: [/* @__PURE__ */ jsx(ThemeIcon, {
								variant: "transparent",
								c: "white",
								bd: 0,
								children: /* @__PURE__ */ jsx(IconHome, {})
							}), expanded && /* @__PURE__ */ jsx(Text, { children: "ホーム" })]
						})
					})
				]
			}),
			/* @__PURE__ */ jsx(Divider, {
				color: "dimmed",
				size: "xs",
				my: "xs",
				w: "100%"
			}),
			/* @__PURE__ */ jsx(Stack, {
				my: "xs",
				opacity: expanded ? 1 : 0,
				w: expanded ? "100%" : 0,
				flex: 1,
				className: SidebarUI_module_default.slot,
				children
			}),
			/* @__PURE__ */ jsxs(Stack, {
				gap: "0.5rem",
				children: [/* @__PURE__ */ jsx(ActionIcon, {
					onClick: onClickSettings,
					variant: "transparent",
					c: "white",
					bd: 0,
					"aria-label": "Settings",
					children: /* @__PURE__ */ jsx(IconSettings, { size: "2rem" })
				}), /* @__PURE__ */ jsx(Avatar, {
					src: accountIcon,
					alt: accountName,
					size: "1.75rem"
				})]
			})
		]
	})
});
var ChannelUI_module_default = { container: "_container_jo2fl_1" };
//#endregion
//#region src/ui/channel/ChannelUI.tsx
var ChannelUI = ({ name, isUnread, onClick }) => /* @__PURE__ */ jsx(Button, {
	component: "a",
	onClick,
	leftSection: /* @__PURE__ */ jsx(Indicator, {
		color: "orange",
		size: 6,
		offset: 3,
		disabled: !isUnread,
		children: /* @__PURE__ */ jsx(IconHash, {})
	}),
	variant: "transparent",
	justify: "left",
	c: "white",
	px: "0.5rem",
	fullWidth: true,
	className: ChannelUI_module_default.container,
	children: /* @__PURE__ */ jsx(Text, { children: name })
});
//#endregion
//#region src/features/sidebar/components/BookmarksSectionBody.tsx
var BookmarksSectionBody = () => {
	const bookmarks = useSuspenseQuery(getBookmarksOptions());
	const navigate = useNavigate();
	return /* @__PURE__ */ jsx(Fragment, { children: bookmarks.data.map((bookmark) => /* @__PURE__ */ jsx(ChannelUI, {
		name: bookmark.name,
		onClick: () => navigate({ to: "/" })
	}, bookmark.name)) });
};
//#endregion
//#region src/features/sidebar/components/ChannelsSectionBody.tsx
var ChannelsSectionBody = () => {
	useSuspenseQuery(getChannelsOptions());
	return /* @__PURE__ */ jsx(Fragment, { children: "TODO: ChannelTreeUI" });
};
//#endregion
//#region src/ui/account/AccountUI.tsx
/** Indicator の色を返す, undefined は非表示を意味する */
var getStatusColor = (status) => {
	switch (status) {
		case "online": return "green";
		case "idling": return "yellow";
		case "offline": return;
		case "busy": return "red";
		case "hiding": return;
	}
};
var AccountUI = ({ icon, name, status }) => {
	const statusColor = getStatusColor(status);
	return /* @__PURE__ */ jsxs(Group, {
		gap: "xs",
		wrap: "nowrap",
		children: [/* @__PURE__ */ jsx(Indicator, {
			inline: true,
			position: "bottom-end",
			size: 14,
			offset: 7,
			withBorder: true,
			color: statusColor,
			disabled: statusColor == null,
			children: /* @__PURE__ */ jsx(Avatar, {
				src: icon,
				size: "2rem"
			})
		}), /* @__PURE__ */ jsx(Text, {
			mt: -2,
			truncate: true,
			children: name
		})]
	});
};
//#endregion
//#region src/features/sidebar/components/MembersSectionBody.tsx
var MembersSectionBody = () => {
	return /* @__PURE__ */ jsx(Fragment, { children: useSuspenseQuery(getAccountsOptions()).data.map((account) => /* @__PURE__ */ jsx(AccountUI, {
		icon: account.icon,
		name: account.nickname ?? account.name,
		status: account.status
	}, account.id)) });
};
//#endregion
//#region src/features/sidebar/components/UnreadsSectionBody.tsx
var UnreadsSectionBody = () => {
	const unreadChannels = useSuspenseQuery(getUnreadChannelsOptions());
	const navigate = useNavigate();
	return /* @__PURE__ */ jsx(Fragment, { children: unreadChannels.data.map((unread) => /* @__PURE__ */ jsx(ChannelUI, {
		name: unread.name,
		isUnread: true,
		onClick: () => navigate({ to: "/" })
	}, unread.name)) });
};
//#endregion
//#region src/features/sidebar/components/Sidebar.tsx
var Loading = () => /* @__PURE__ */ jsx(Loader, {
	type: "dots",
	size: "sm",
	w: "100%"
});
var ErrorText = () => /* @__PURE__ */ jsx(Text, {
	c: "red",
	children: "Something went wrong."
});
var Sidebar = ({ expanded, toggleExpand }) => {
	const navigate = useNavigate();
	const account = {
		name: "popolphin",
		icon: ""
	};
	const onClickSearch = useCallback(() => navigate({ to: "/" }), [navigate]);
	const onClickHome = useCallback(() => navigate({ to: "/" }), [navigate]);
	const onClickSettings = useCallback(() => navigate({ to: "/" }), [navigate]);
	return /* @__PURE__ */ jsx(SidebarUI, {
		width: "100%",
		accountName: account.name,
		accountIcon: account.icon,
		expanded,
		toggleExpand,
		onClickSearch,
		onClickHome,
		onClickSettings,
		children: /* @__PURE__ */ jsxs(SectionsUI, {
			defaultValue: [
				"未読",
				"ブックマーク",
				"チャンネル",
				"メンバー"
			],
			children: [
				/* @__PURE__ */ jsx(SectionUI, {
					title: "未読",
					children: /* @__PURE__ */ jsx(ErrorBoundary, {
						fallback: /* @__PURE__ */ jsx(ErrorText, {}),
						children: /* @__PURE__ */ jsx(Suspense, {
							fallback: /* @__PURE__ */ jsx(Loading, {}),
							children: /* @__PURE__ */ jsx(UnreadsSectionBody, {})
						})
					})
				}),
				/* @__PURE__ */ jsx(SectionUI, {
					title: "ブックマーク",
					children: /* @__PURE__ */ jsx(ErrorBoundary, {
						fallback: /* @__PURE__ */ jsx(ErrorText, {}),
						children: /* @__PURE__ */ jsx(Suspense, {
							fallback: /* @__PURE__ */ jsx(Loading, {}),
							children: /* @__PURE__ */ jsx(BookmarksSectionBody, {})
						})
					})
				}),
				/* @__PURE__ */ jsx(SectionUI, {
					title: "チャンネル",
					children: /* @__PURE__ */ jsx(ErrorBoundary, {
						fallback: /* @__PURE__ */ jsx(ErrorText, {}),
						children: /* @__PURE__ */ jsx(Suspense, {
							fallback: /* @__PURE__ */ jsx(Loading, {}),
							children: /* @__PURE__ */ jsx(ChannelsSectionBody, {})
						})
					})
				}),
				/* @__PURE__ */ jsx(SectionUI, {
					title: "メンバー",
					children: /* @__PURE__ */ jsx(ErrorBoundary, {
						fallback: /* @__PURE__ */ jsx(ErrorText, {}),
						children: /* @__PURE__ */ jsx(Suspense, {
							fallback: /* @__PURE__ */ jsx(Loading, {}),
							children: /* @__PURE__ */ jsx(MembersSectionBody, {})
						})
					})
				})
			]
		})
	});
};
var MessageUI_module_default = { name: "_name_12kx8_1" };
//#endregion
//#region src/ui/message/MessageUI.tsx
var MessageUI = ({ icon, name, content }) => /* @__PURE__ */ jsxs(Group, {
	align: "flex-start",
	gap: "xs",
	wrap: "nowrap",
	children: [/* @__PURE__ */ jsx(Avatar, {
		src: icon,
		size: "2.85rem",
		alt: name
	}), /* @__PURE__ */ jsxs(Stack, {
		gap: 0,
		children: [/* @__PURE__ */ jsx(Title, {
			order: 3,
			size: "md",
			mt: "-0.1rem",
			lineClamp: 1,
			className: MessageUI_module_default.name,
			children: name
		}), /* @__PURE__ */ jsx(Text, { children: content })]
	})]
});
var index_module_default = {
	navbar: "_navbar_1smnt_1",
	main: "_main_1smnt_5"
};
//#endregion
//#region src/routes/index.tsx?tsr-split=component
function Home() {
	const [sidebarExpanded, { toggle: toggleSidebarExpand }] = useDisclosure(true);
	return /* @__PURE__ */ jsxs(AppShell, {
		padding: "md",
		navbar: {
			width: sidebarExpanded ? 300 : 60,
			breakpoint: "2rem"
		},
		bg: "#d9d9d9",
		withBorder: false,
		transitionDuration: 200,
		classNames: {
			navbar: index_module_default.navbar,
			main: index_module_default.main
		},
		children: [/* @__PURE__ */ jsx(AppShell.Navbar, {
			p: "0.5rem",
			bg: "#d9d9d9",
			children: /* @__PURE__ */ jsx(Sidebar, {
				expanded: sidebarExpanded,
				toggleExpand: toggleSidebarExpand
			})
		}), /* @__PURE__ */ jsxs(AppShell.Main, {
			bg: "#d9d9d9",
			children: [/* @__PURE__ */ jsxs(Stack, {
				gap: "lg",
				my: "md",
				children: [/* @__PURE__ */ jsx(MessageUI, {
					icon: "",
					name: "popolphin",
					content: "ほげ"
				}), /* @__PURE__ */ jsx(MessageUI, {
					icon: "",
					name: "popolphin",
					content: "ふが"
				})]
			}), /* @__PURE__ */ jsx(Box, {
				pos: "sticky",
				bottom: "0.5rem",
				children: /* @__PURE__ */ jsx(MessageInput, { channel: {
					id: "abc",
					name: "general"
				} })
			})]
		})]
	});
}
//#endregion
export { Home as component };
