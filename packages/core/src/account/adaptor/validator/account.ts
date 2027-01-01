import * as v from "valibot";
import {
  accountNameSchema,
  bioSchema,
  nicknameSchema,
} from "#/account/model/account.js";
import { statusSchema } from "#/account/model/onlineStatus.js";

// Note: SnowflakeId を Base32 エンコードしたもの
// ToDo: idのスキーマは全部共通なのでどこかにまとめたい
export const accountIdSchema = v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/));

// GET /accounts

export const getAccountsResponseItemSchema = v.object({
  id: v.string(),
  name: v.string(),
  nickname: v.string(),
  active: v.boolean(),
});

export type GetAccountsResponseItem = v.InferOutput<
  typeof getAccountsResponseItemSchema
>;

export const getAccountsResponseSchema = v.array(getAccountsResponseItemSchema);

export type GetAccountsResponse = v.InferOutput<
  typeof getAccountsResponseSchema
>;

// GET /accounts/{id}

export const getAccountResponseSchema = v.object({
  id: v.string(),
  name: v.string(),
  nickname: v.string(),
  bio: v.string(),
  active: v.boolean(),
});

export type GetAccountResponse = v.InferOutput<typeof getAccountResponseSchema>;

// GET /accounts/online

export const getAccountsOnlineStatusResponseItemSchema = v.object({
  id: v.string(),
  status: statusSchema,
});

export type GetAccountsOnlineStatusResponseItem = v.InferOutput<
  typeof getAccountsOnlineStatusResponseItemSchema
>;

export const getAccountsOnlineStatusResponseSchema = v.array(
  getAccountsOnlineStatusResponseItemSchema,
);

export type GetAccountsOnlineStatusResponse = v.InferOutput<
  typeof getAccountsOnlineStatusResponseSchema
>;

// GET /accounts/@me

export const getMeResponseSchema = v.object({
  id: v.string(),
  name: v.string(),
  nickname: v.string(),
  bio: v.string(),
  active: v.boolean(),
});

export type GetMeResponse = v.InferOutput<typeof getMeResponseSchema>;

// POST /accounts/@me/activate

export const activateAccountRequestSchema = v.object({
  name: accountNameSchema,
});

export type ActivateAccountRequest = v.InferOutput<
  typeof activateAccountRequestSchema
>;

export const activateAccountResponseSchema = v.object({
  id: v.string(),
  name: v.string(),
});

export type ActivateAccountResponse = v.InferOutput<
  typeof activateAccountResponseSchema
>;

// PUT /accounts/@me/nickname

export const updateNicknameRequestSchema = v.object({
  nickname: nicknameSchema,
});

export type UpdateNicknameRequest = v.InferOutput<
  typeof updateNicknameRequestSchema
>;

export const updateNicknameResponseSchema = v.object({
  nickname: v.string(),
});

export type UpdateNicknameResponse = v.InferOutput<
  typeof updateNicknameResponseSchema
>;

// PUT /accounts/@me/bio

export const updateBioRequestSchema = v.object({
  bio: bioSchema,
});

export type UpdateBioRequest = v.InferOutput<typeof updateBioRequestSchema>;

export const updateBioResponseSchema = v.object({
  bio: v.string(),
});

export type UpdateBioResponse = v.InferOutput<typeof updateBioResponseSchema>;
