import {
  ActionIcon,
  Avatar,
  Button,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import {
  IconChevronsLeft,
  IconChevronsRight,
  IconHome,
  IconSearch,
  IconSettings,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import styles from "./SidebarUI.module.css";

export type SidebarUIProps = {
  width: number | string;
  accountName: string;
  accountIcon: string;
  expanded: boolean;
  toggleExpand: () => void;
  onClickSearch: () => void;
  onClickHome: () => void;
  onClickSettings: () => void;
  children: ReactNode;
};

export const SidebarUI = ({
  width,
  accountName,
  accountIcon,
  expanded,
  toggleExpand,
  onClickSearch,
  onClickHome,
  onClickSettings,
  children,
}: SidebarUIProps) => (
  <Paper
    radius="sm"
    bg="#444444"
    c="white"
    p="0.5rem"
    h="100%"
    w={width}
    className={styles.container}
  >
    <Stack gap={0} h="100%" align="left">
      <Stack gap="0.5rem" align="left">
        <ActionIcon
          onClick={toggleExpand}
          variant="transparent"
          c="white"
          bd={0}
          ml={-1}
          aria-label={expanded ? "Collapse" : "Expand"}
        >
          {expanded ? (
            <IconChevronsLeft size="2rem" />
          ) : (
            <IconChevronsRight size="2rem" />
          )}
        </ActionIcon>
        <ActionIcon
          onClick={onClickSearch}
          variant="transparent"
          c="white"
          bd={0}
          aria-label="Search"
        >
          <IconSearch />
        </ActionIcon>
        <Button
          onClick={onClickHome}
          variant="transparent"
          c="white"
          justify="left"
          bd={0}
          p={0}
          h="1.75rem"
        >
          <Group gap="0.5rem" wrap="nowrap">
            <ThemeIcon variant="transparent" c="white" bd={0}>
              <IconHome />
            </ThemeIcon>
            {expanded && <Text>ホーム</Text>}
          </Group>
        </Button>
      </Stack>

      <Divider color="dimmed" size="xs" my="xs" w="100%" />

      <Stack
        my="xs"
        opacity={expanded ? 1 : 0}
        w={expanded ? "100%" : 0}
        flex={1}
        className={styles.slot}
      >
        {children}
      </Stack>

      <Stack gap="0.5rem">
        <ActionIcon
          onClick={onClickSettings}
          variant="transparent"
          c="white"
          bd={0}
          aria-label="Settings"
        >
          <IconSettings size="2rem" />
        </ActionIcon>
        <Avatar src={accountIcon} alt={accountName} size="1.75rem" />
      </Stack>
    </Stack>
  </Paper>
);
