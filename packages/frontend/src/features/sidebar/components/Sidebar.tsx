import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { AccountUI } from "#/ui/account/AccountUI";
import { ChannelUI } from "#/ui/channel/ChannelUI";
import { SectionsUI } from "#/ui/sidebar/SectionsUI";
import { SectionUI } from "#/ui/sidebar/SectionUI";
import { SidebarUI } from "#/ui/sidebar/SidebarUI";

export type SidebarProps = {
  expanded: boolean;
  toggleExpand: () => void;
};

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
      <SectionsUI>
        <SectionUI title="未読">
          <ChannelUI
            name="雑談"
            isUnread
            onClick={() => navigate({ to: "/" })}
          />
        </SectionUI>
        <SectionUI title="ブックマーク">
          <ChannelUI name="general" onClick={() => navigate({ to: "/" })} />
          <ChannelUI
            name="雑談"
            isUnread
            onClick={() => navigate({ to: "/" })}
          />
        </SectionUI>
        <SectionUI title="チャンネル">TODO: ChannelUI</SectionUI>
        <SectionUI title="メンバー">
          <AccountUI icon="" name="popolphin" status="online" />
        </SectionUI>
      </SectionsUI>
    </SidebarUI>
  );
};
