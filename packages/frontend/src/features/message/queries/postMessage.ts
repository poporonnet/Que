import { mutationOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { type Api, api } from "#/api";

const postMessageQueryPropsSchema = v.object({
  channelId: v.string(),
  content: v.pipe(v.string(), v.trim(), v.nonEmpty()),
});

type PostMessageQueryProps = v.InferOutput<typeof postMessageQueryPropsSchema>;

export const postMessageFactory =
  (api: Api) =>
  async ({ data }: { data: PostMessageQueryProps }) => {
    const message = await api.createMessage({
      channelId: data.channelId,
      content: data.content,
    });
    return { id: message.id };
  };

const postMessageQuery = createServerFn({ method: "POST" })
  .inputValidator(postMessageQueryPropsSchema)
  .handler(postMessageFactory(api));

export const postMessageOptions = () =>
  mutationOptions({
    mutationFn: postMessageQuery,
  });

export type PostMessageQueryRes = Awaited<ReturnType<typeof postMessageQuery>>;
