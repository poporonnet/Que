import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { type Api, api } from "#/api";

const getChannelsQueryPropsSchema = v.object({
  parentId: v.optional(v.string()),
  depth: v.optional(v.number()),
});

type GetChannelsQueryProps = v.InferOutput<typeof getChannelsQueryPropsSchema>;

export const getChannelsFactory =
  (api: Api) =>
  async ({ data }: { data: GetChannelsQueryProps }) => {
    return api.getChannels(data);
  };

const getChannelsQuery = createServerFn({ method: "GET" })
  .validator(getChannelsQueryPropsSchema)
  .handler(getChannelsFactory(api));

export const getChannelsOptions = () =>
  queryOptions({
    queryKey: ["channels"],
    queryFn: () => getChannelsQuery({ data: {} }),
  });

export type GetChannelsQueryRes = Awaited<ReturnType<typeof getChannelsQuery>>;
