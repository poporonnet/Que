import { Avatar, Group, Stack, Text, Title } from "@mantine/core";
import styles from "./MessageUI.module.css";

export type MessageUIProps = {
  icon: string;
  name: string;
  content: string;
};

export const MessageUI = ({ icon, name, content }: MessageUIProps) => (
  <Group align="flex-start" gap="xs" wrap="nowrap">
    <Avatar src={icon} size="2.85rem" alt={name} />
    <Stack gap="0.3rem">
      <Title
        order={3}
        size="md"
        lh="1rem"
        lineClamp={1}
        className={styles.name}
      >
        {name}
      </Title>
      <Text>{content}</Text>
    </Stack>
  </Group>
);
