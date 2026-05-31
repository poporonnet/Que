import { Loader } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import { Suspense, useCallback } from "react";
import { SectionsUI } from "#/ui/sidebar/SectionsUI";
import { SectionUI } from "#/ui/sidebar/SectionUI";
import { SidebarUI } from "#/ui/sidebar/SidebarUI";
import { BookmarksSectionBody } from "./BookmarksSectionBody";
import { ChannelsSectionBody } from "./ChannelsSectionBody";
import { MembersSectionBody } from "./MembersSectionBody";
import { UnreadsSectionBody } from "./UnreadsSectionBody";

export type SidebarProps = {
  expanded: boolean;
  toggleExpand: () => void;
};

const Loading = () => <Loader type="dots" size="sm" w="100%" />;

export const Sidebar = ({ expanded, toggleExpand }: SidebarProps) => {
  const navigate = useNavigate();

  const account = { name: "popolphin", icon: "" };
  const onClickSearch = useCallback(() => navigate({ to: "/" }), [navigate]);
  const onClickHome = useCallback(() => navigate({ to: "/" }), [navigate]);
  const onClickSettings = useCallback(() => navigate({ to: "/" }), [navigate]);

  return (
    <SidebarUI
      width="100%"
      accountName={account.name}
      accountIcon={account.icon}
      expanded={expanded}
      toggleExpand={toggleExpand}
      onClickSearch={onClickSearch}
      onClickHome={onClickHome}
      onClickSettings={onClickSettings}
    >
      <SectionsUI
        defaultValue={["未読", "ブックマーク", "チャンネル", "メンバー"]}
      >
        <SectionUI title="未読">
          <Suspense fallback={<Loading />}>
            <UnreadsSectionBody />
          </Suspense>
        </SectionUI>
        <SectionUI title="ブックマーク">
          <Suspense fallback={<Loading />}>
            <BookmarksSectionBody />
          </Suspense>
        </SectionUI>
        <SectionUI title="チャンネル">
          <Suspense fallback={<Loading />}>
            <ChannelsSectionBody />
          </Suspense>
        </SectionUI>
        <SectionUI title="メンバー">
          <Suspense fallback={<Loading />}>
            <MembersSectionBody />
          </Suspense>
        </SectionUI>
      </SectionsUI>
    </SidebarUI>
  );
};
