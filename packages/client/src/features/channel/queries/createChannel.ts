import { mutationOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { type Api, api } from "#/api";

const createChannelQueryPropsSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.nonEmpty()),
  topic: v.pipe(v.string(), v.trim()),
  parentId: v.nullable(v.string()),
});

type CreateChannelQueryProps = v.InferOutput<
  typeof createChannelQueryPropsSchema
>;

export const createChannelFactory =
  (api: Api) =>
  async ({ data }: { data: CreateChannelQueryProps }) => {
    const channel = await api.createChannel({
      name: data.name,
      topic: data.topic,
      parentId: data.parentId,
    });
    return { id: channel.id };
  };

const createChannelQuery = createServerFn({ method: "POST" })
  .validator(createChannelQueryPropsSchema)
  .handler(createChannelFactory(api));

export const createChannelOptions = () =>
  mutationOptions({
    mutationFn: createChannelQuery,
  });

export type CreateChannelQueryRes = Awaited<
  ReturnType<typeof createChannelQuery>
>;
