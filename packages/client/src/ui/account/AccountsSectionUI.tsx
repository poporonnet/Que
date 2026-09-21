import { Stack } from "@mantine/core";
import { AccountUI, type AccountUIProps } from "./AccountUI";

export type AccountsSectionUIProps = {
  accounts: (AccountUIProps & { id: string })[];
};

export const AccountsSectionUI = ({ accounts }: AccountsSectionUIProps) => (
  <Stack>
    {accounts.map(({ id, ...account }) => (
      <AccountUI key={id} {...account} />
    ))}
  </Stack>
);
