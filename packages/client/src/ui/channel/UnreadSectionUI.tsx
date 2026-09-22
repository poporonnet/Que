import { Stack } from "@mantine/core";
import { SectionUI } from "#/ui/sidebar/SectionUI";
import { ChannelUI, type ChannelUIProps } from "./ChannelUI";

export type UnreadSectionUIProps = {
  channels: Pick<ChannelUIProps, "name" | "onClick">[];
};

export const UnreadSectionUI = ({ channels }: UnreadSectionUIProps) => (
  <SectionUI title={`未読 (${channels.length})`}>
    <Stack gap={0}>
      {channels.map((channel) => (
        <ChannelUI
          key={channel.name}
          name={channel.name}
          isUnread
          onClick={channel.onClick}
        />
      ))}
    </Stack>
  </SectionUI>
);
