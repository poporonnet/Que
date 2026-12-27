import { mutationOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { type Api, api } from "#/api";

const updateNicknameQueryPropsSchema = v.object({
  nickname: v.pipe(v.string(), v.trim(), v.nonEmpty()),
});

type UpdateNicknameQueryProps = v.InferOutput<
  typeof updateNicknameQueryPropsSchema
>;

export const updateNicknameFactory =
  (api: Api) =>
  async ({ data }: { data: UpdateNicknameQueryProps }) => {
    const account = await api.updateNickname({ nickname: data.nickname });
    return { nickname: account.nickname };
  };

const updateNicknameQuery = createServerFn({ method: "POST" })
  .validator(updateNicknameQueryPropsSchema)
  .handler(updateNicknameFactory(api));

export const updateNicknameOptions = () =>
  mutationOptions({
    mutationFn: updateNicknameQuery,
  });

export type UpdateNicknameQueryRes = Awaited<
  ReturnType<typeof updateNicknameQuery>
>;
