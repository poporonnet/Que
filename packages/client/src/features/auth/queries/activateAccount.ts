import { mutationOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { type Api, api } from "#/api";

const activateAccountQueryPropsSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.nonEmpty()),
  nickname: v.string(),
});

type ActivateAccountQueryProps = v.InferOutput<
  typeof activateAccountQueryPropsSchema
>;

export const activateAccountFactory =
  (api: Api) =>
  async ({ data }: { data: ActivateAccountQueryProps }) => {
    const account = await api.activateAccount({ name: data.name });
    await api.updateNickname({ nickname: data.nickname });
    return { id: account.id };
  };

const activateAccountQuery = createServerFn({ method: "POST" })
  .validator(activateAccountQueryPropsSchema)
  .handler(activateAccountFactory(api));

export const activateAccountOptions = () =>
  mutationOptions({
    mutationFn: activateAccountQuery,
  });

export type ActivateAccountQueryRes = Awaited<
  ReturnType<typeof activateAccountQuery>
>;
