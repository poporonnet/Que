import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { type Api, api } from "#/api";

export const getChannelsFactory = (_api: Api) => async () => {
  return [{ name: "general" }];
};

const getChannelsQuery = createServerFn({ method: "GET" }).handler(
  getChannelsFactory(api),
);

export const getChannelsOptions = () =>
  queryOptions({
    queryKey: ["channels"],
    queryFn: getChannelsQuery,
  });

export type GetChannelsQueryRes = Awaited<ReturnType<typeof getChannelsQuery>>;
