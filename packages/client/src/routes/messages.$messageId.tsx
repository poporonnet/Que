import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/messages/$messageId')({
  loader: async ({ params: _ }) => {
    // TODO: messageIdからchannelIdを取得
    // const channelId = "DB2263765436";

    throw Route.redirect({
      to: "/"
      // to: `/channels/${channelId}/?messageId=${params.messageId}`,
    });
  },
});
