import { useSuspenseQuery } from "@tanstack/react-query";
import { AccountsSectionUI } from "#/ui/account/AccountsSectionUI";
import { getAccountsOptions } from "../queries/getAccounts";

export const MembersSectionBody = () => {
  const accounts = useSuspenseQuery(getAccountsOptions());

  return (
    <AccountsSectionUI
      accounts={accounts.data.map((account) => ({
        id: account.id,
        icon: account.icon,
        name: account.nickname ?? account.name,
        status: account.status,
      }))}
    />
  );
};
