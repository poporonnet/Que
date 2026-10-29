import { Anchor, Group, Paper, Stack, Text, ThemeIcon } from "@mantine/core";
import { IconBrandGithub, IconExternalLink } from "@tabler/icons-react";

export type GithubLinkUIProps = {
  accountName: string;
};

export const GithubLinkUI = ({ accountName }: GithubLinkUIProps) => {
  const url = `https://github.com/${accountName}`;

  return (
    <Paper radius="lg" bg="#c0c0c0" px="xl" py="md">
      <Group wrap="nowrap" gap="lg">
        <ThemeIcon size="3rem" radius="md" color="#666666">
          <IconBrandGithub size="1.75rem" />
        </ThemeIcon>
        <Stack gap={2} miw={0}>
          <Text size="lg" fw={500} c="#222222" truncate>
            {accountName}
          </Text>
          <Anchor
            href={url}
            target="_blank"
            rel="noreferrer"
            size="xs"
            c="#555555"
            truncate
          >
            <Group gap={4} wrap="nowrap" component="span">
              {url}
              <IconExternalLink size="0.75rem" />
            </Group>
          </Anchor>
        </Stack>
      </Group>
    </Paper>
  );
};
