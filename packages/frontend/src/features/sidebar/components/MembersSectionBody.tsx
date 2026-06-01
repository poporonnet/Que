import { useSuspenseQuery } from "@tanstack/react-query";
import { AccountUI } from "#/ui/account/AccountUI";
import { getAccountsOptions } from "../queries/getAccounts";

export const MembersSectionBody = () => {
  const accounts = useSuspenseQuery(getAccountsOptions());

  return (
    <>
      {accounts.data.map((account) => (
        <AccountUI
          icon={account.icon}
          name={account.nickname ?? account.name}
          status={account.status}
          key={account.id}
        />
      ))}
    </>
  );
};
