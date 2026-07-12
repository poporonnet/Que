import { AppShell, Box, Stack } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { createFileRoute } from "@tanstack/react-router";
import { MessageInput } from "#/features/message/components/MessageInput";
import { Sidebar } from "#/features/sidebar/components/Sidebar";
import { getAccountsOptions } from "#/features/sidebar/queries/getAccounts";
import { getBookmarksOptions } from "#/features/sidebar/queries/getBookmarks";
import { getChannelsOptions } from "#/features/sidebar/queries/getChannels";
import { getUnreadChannelsOptions } from "#/features/sidebar/queries/getUnreadChannels";
import { MessageUI } from "#/ui/message/MessageUI";
import styles from "./index.module.css";

export const Route = createFileRoute("/channels/$channelId")({
  loader: async ({ context }) => {
    await Promise.all(
      [
        context.queryClient.ensureQueryData(getUnreadChannelsOptions()),
        context.queryClient.ensureQueryData(getBookmarksOptions()),
        context.queryClient.ensureQueryData(getAccountsOptions()),
        context.queryClient.ensureQueryData(getChannelsOptions()),
      ].map((promise) => promise.catch((error) => console.error(error))),
    );
  },
  component: Channel,
});

function Channel() {
  const [sidebarExpanded, { toggle: toggleSidebarExpand }] =
    useDisclosure(true);

  const { channelId } = Route.useParams();
  const channel = { id: channelId, name: "general" };

  return (
    <AppShell
      padding="md"
      navbar={{
        width: sidebarExpanded ? 300 : 60,
        breakpoint: "2rem",
      }}
      bg="#d9d9d9"
      withBorder={false}
      transitionDuration={200}
      classNames={{
        navbar: styles.navbar,
        main: styles.main,
      }}
    >
      <AppShell.Navbar p="0.5rem" bg="#d9d9d9">
        <Sidebar
          expanded={sidebarExpanded}
          toggleExpand={toggleSidebarExpand}
        />
      </AppShell.Navbar>
      <AppShell.Main bg="#d9d9d9">
        <Stack gap="lg" my="md">
          <MessageUI icon="" name="popolphin" content="ほげ" />
          <MessageUI icon="" name="popolphin" content="ふが" />
        </Stack>
        <Box pos="sticky" bottom="0.5rem">
          <MessageInput channel={channel} />
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}
