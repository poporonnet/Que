import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { type Api, api } from "#/api";

export const createFactory = <Res>(factory: (api: Api) => () => Promise<Res>) =>
  factory;

export const getAccountsFactory = (api: Api) => async () => {
  const [accounts, accountsOnlineStatus] = await Promise.all([
    api.getAccounts(),
    api.getAccountsOnlineStatus(),
  ]);
  const onlineStatusMap = new Map(
    accountsOnlineStatus.map((status) => [status.id, status.status]),
  );
  return accounts
    .filter((account) => account.active)
    .map((account) => ({
      id: account.id,
      name: account.name,
      nickname: account.nickname,
      status: onlineStatusMap.get(account.id) ?? "offline",
      icon: "",
    }));
};

const getAccountsQuery = createServerFn({ method: "GET" }).handler(() =>
  getAccountsFactory(api)(),
);

export const getAccountsOptions = () =>
  queryOptions({
    queryKey: ["accounts"],
    queryFn: getAccountsQuery,
  });

export type GetAccountsQueryRes = Awaited<ReturnType<typeof getAccountsQuery>>;
