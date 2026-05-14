import { Group, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

export type TimelineItemBodyProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export const TimelineItemBody = ({
  title,
  description,
  children,
}: TimelineItemBodyProps) => (
  <Group gap="xs" align="flex-start">
    <Stack w="10rem" gap={0}>
      <Title order={3} size="md">
        {title}
      </Title>
      <Text size="sm" c="dimmed">
        {description}
      </Text>
    </Stack>
    <Stack w="20rem" align="center" gap="xs">
      {children}
    </Stack>
  </Group>
);
