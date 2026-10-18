import * as v from "valibot";

export const errorResponseSchema = v.object({
  type: v.string(),
  code: v.string(),
  title: v.string(),
});

export type ErrorResponse = v.InferOutput<typeof errorResponseSchema>;

export const errorExample = (code: string, title: string) => ({
  type: `https://que.poporon.org/api/v1/docs/errors/${code.toLowerCase()}`,
  code,
  title,
});
