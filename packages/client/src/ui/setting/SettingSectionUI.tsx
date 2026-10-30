import { Stack, Title } from "@mantine/core";
import type { ReactNode } from "react";

export type SettingSectionUIProps = {
  title: string;
  children: ReactNode;
};

export const SettingSectionUI = ({
  title,
  children,
}: SettingSectionUIProps) => (
  <Stack gap="sm" component="section">
    <Title order={2} size="1.25rem" fw={500} c="#444444">
      {title}
    </Title>
    {children}
  </Stack>
);
