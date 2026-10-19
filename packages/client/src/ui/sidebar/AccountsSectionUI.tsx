import { Stack } from "@mantine/core";
import { AccountUI, type AccountUIProps } from "../account/AccountUI";

export const AccountsSectionUI = ({
  accounts,
}: {
  accounts: AccountUIProps[];
}) => (
  <Stack>
    {accounts.map((account) => (
      <AccountUI key={account.name} {...account} />
    ))}
  </Stack>
);
