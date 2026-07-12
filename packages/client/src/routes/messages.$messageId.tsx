import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/messages/$messageId")({
  loader: async ({ params }) => {
    // TODO: messageIdからchannelIdを取得
    const channelId = "DB2263765436";

    throw Route.redirect({
      to: `/channels/$channelId`,
      params: {
        channelId: channelId,
      },
      search: {
        messageId: params.messageId,
      },
    });
  },
});
