import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { type Api, api } from "#/api";

export const getUnreadChannelsFactory = (_api: Api) => async () => {
  return [{ name: "雑談" }];
};

const getUnreadChannelsQuery = createServerFn({ method: "GET" }).handler(
  getUnreadChannelsFactory(api),
);

export const getUnreadChannelsOptions = () =>
  queryOptions({
    queryKey: ["unreadChannels"],
    queryFn: getUnreadChannelsQuery,
  });

export type GetUnreadChannelsQueryRes = Awaited<
  ReturnType<typeof getUnreadChannelsQuery>
>;
