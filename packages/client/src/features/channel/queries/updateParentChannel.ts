import { mutationOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { type Api, api } from "#/api";

const updateParentChannelQueryPropsSchema = v.object({
  id: v.pipe(v.string(), v.trim(), v.nonEmpty()),
  parentId: v.nullable(v.pipe(v.string(), v.trim(), v.nonEmpty())),
});
type UpdateParentChannelQueryProps = v.InferOutput<
  typeof updateParentChannelQueryPropsSchema
>;
export const updateParentChannelFactory =
  (api: Api) =>
  async ({ data }: { data: UpdateParentChannelQueryProps }) => {
    await api.updateParentChannel({
      id: data.id,
      parentId: data.parentId,
    });
  };

const updateParentChannelQuery = createServerFn({ method: "POST" })
  .validator(updateParentChannelQueryPropsSchema)
  .handler(updateParentChannelFactory(api));

export const updateParentChannelOptions = () =>
  mutationOptions({
    mutationFn: updateParentChannelQuery,
  });
