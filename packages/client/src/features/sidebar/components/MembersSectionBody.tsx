import { useSuspenseQuery } from "@tanstack/react-query";
import { AccountsSectionUI } from "#/ui/sidebar/AccountsSectionUI.tsx";
import { getAccountsOptions } from "../queries/getAccounts";

export const MembersSectionBody = () => {
  const accounts = useSuspenseQuery(getAccountsOptions());

  return (
    <AccountsSectionUI
      accounts={accounts.data.map((account) => ({
        icon: account.icon,
        name: account.nickname ?? account.name,
        status: account.status,
      }))}
    />
  );
};
