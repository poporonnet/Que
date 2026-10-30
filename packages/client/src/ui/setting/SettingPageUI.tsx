import { Button, Center, Paper, Stack, Title } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import type { ReactNode } from "react";

export type SettingPageUIProps = {
  onClickBack: () => void;
  children: ReactNode;
};

export const SettingPageUI = ({
  onClickBack,
  children,
}: SettingPageUIProps) => (
  <Center mih="100dvh" bg="#666666" p="xl">
    <Stack gap="sm" w="100%" maw={640}>
      <Button
        onClick={onClickBack}
        variant="transparent"
        c="white"
        size="compact-sm"
        px={0}
        style={{ alignSelf: "flex-start" }}
        leftSection={<IconArrowLeft size="1rem" />}
      >
        戻る
      </Button>
      <Paper radius="lg" bg="#d9d9d9" px="xl" py="3rem" mih="36rem">
        <Stack gap="xl">
          <Title order={1} size="1.5rem" fw={500} c="#333333">
            設定
          </Title>
          {children}
        </Stack>
      </Paper>
    </Stack>
  </Center>
);
