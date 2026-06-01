import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ChannelUI } from "#/ui/channel/ChannelUI";
import { getUnreadChannelsOptions } from "../queries/getUnreadChannels";

export const UnreadsSectionBody = () => {
  const unreadChannels = useSuspenseQuery(getUnreadChannelsOptions());

  const navigate = useNavigate();

  return (
    <>
      {unreadChannels.data.map((unread) => (
        <ChannelUI
          name={unread.name}
          isUnread
          onClick={() => navigate({ to: "/" })}
          key={unread.name}
        />
      ))}
    </>
  );
};
