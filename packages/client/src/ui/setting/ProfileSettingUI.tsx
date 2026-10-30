import {
  Avatar,
  Button,
  Group,
  Paper,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { IconPhoto } from "@tabler/icons-react";
import styles from "./ProfileSettingUI.module.css";

export type ProfileSettingUIProps = {
  icon: string;
  accountName: string;
  displayName: string;
  onChangeDisplayName: (value: string) => void;
  onClickChangeIcon: () => void;
  onClickSave: () => void;
  loadingSave?: boolean;
  disabledSave?: boolean;
};

export const ProfileSettingUI = ({
  icon,
  accountName,
  displayName,
  onChangeDisplayName,
  onClickChangeIcon,
  onClickSave,
  loadingSave,
  disabledSave,
}: ProfileSettingUIProps) => (
  <Paper radius="lg" bg="#c0c0c0" p="xl">
    <Group align="stretch" wrap="nowrap" gap="2.5rem">
      <Stack align="center" justify="space-between" gap="md">
        <Avatar
          src={icon}
          alt="アイコン"
          size="7rem"
          variant="filled"
          color="#8fa8ff"
        />
        <Button
          onClick={onClickChangeIcon}
          color="#666666"
          size="sm"
          radius="xl"
          fw={400}
          leftSection={<IconPhoto size="1rem" />}
        >
          アイコンを変更
        </Button>
      </Stack>
      <Stack justify="space-between" flex={1} miw={0} gap="lg">
        <Stack gap="md">
          <Text size="1.5rem" fw={500} c="#222222" lh={1.3} truncate>
            @{accountName}
          </Text>
          <TextInput
            label="表示名"
            placeholder="未設定"
            value={displayName}
            onChange={(event) => onChangeDisplayName(event.currentTarget.value)}
            radius="md"
            classNames={{ label: styles.label, input: styles.input }}
          />
        </Stack>
        <Group justify="flex-end">
          <Button
            onClick={onClickSave}
            loading={loadingSave}
            disabled={disabledSave}
            color="#666666"
            size="sm"
            radius="xl"
            fw={400}
            px="lg"
          >
            設定を保存
          </Button>
        </Group>
      </Stack>
    </Group>
  </Paper>
);
