import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { type Api, api } from "#/api";
import type { GetChannelsProps } from "#/api/channel";

export const getChannelsFactory =
  (api: Api) => async (props?: GetChannelsProps) => {
    return api.getChannels(props);
  };

const getChannelsQuery = createServerFn({ method: "GET" }).handler(() =>
  getChannelsFactory(api)(),
);

export const getChannelsOptions = () =>
  queryOptions({
    queryKey: ["channels"],
    queryFn: getChannelsQuery,
  });

export type GetChannelsQueryRes = Awaited<ReturnType<typeof getChannelsQuery>>;
