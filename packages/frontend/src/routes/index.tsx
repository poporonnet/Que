import { AppShell, Stack } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { createFileRoute } from "@tanstack/react-router";
import { AccountUI } from "#/ui/account/AccountUI";
import { MessageUI } from "#/ui/message/MessageUI";
import { SectionsUI } from "#/ui/sidebar/SectionsUI";
import { SectionUI } from "#/ui/sidebar/SectionUI";
import { SidebarUI } from "#/ui/sidebar/SidebarUI";
import styles from "./index.module.css";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [sidebarExpanded, { toggle: toggleSidebarExpand }] =
    useDisclosure(true);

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
        <SidebarUI
          width="100%"
          expanded={sidebarExpanded}
          toggleExpand={toggleSidebarExpand}
          onClickHome={() => {}}
          onClickSearch={() => {}}
          onClickSettings={() => {}}
          accountIcon=""
          accountName="popolphin"
        >
          <SectionsUI>
            <SectionUI title="未読">TODO: ChannelUI</SectionUI>
            <SectionUI title="ブックマーク">TODO: ChannelUI</SectionUI>
            <SectionUI title="チャンネル">TODO: ChannelUI</SectionUI>
            <SectionUI title="メンバー">
              <AccountUI icon="" name="popolphin" status="online" />
            </SectionUI>
          </SectionsUI>
        </SidebarUI>
      </AppShell.Navbar>
      <AppShell.Main bg="#d9d9d9">
        <Stack gap="lg" my="md">
          <MessageUI icon="" name="popolphin" content="ほげ" />
          <MessageUI icon="" name="popolphin" content="ふが" />
        </Stack>
      </AppShell.Main>
    </AppShell>
  );
}
