import { Anchor, Avatar, Button, Paper, Stack, Title } from "@mantine/core";

export type SigninCardUIProps = {
  logoSrc?: string;
  title: string;
  onClickGithubAuth: () => void;
  loadingGithubAuth?: boolean;
  onClickSignup: () => void;
};

export const SigninCardUI = ({
  logoSrc,
  title,
  onClickGithubAuth,
  loadingGithubAuth,
  onClickSignup,
}: SigninCardUIProps) => (
  <Paper shadow="md" withBorder px="3rem" py="xl" w="fit-content">
    <Stack align="center" gap="lg">
      <Avatar src={logoSrc} size="6rem" />
      <Title order={2} size="lg">
        {title}
      </Title>
      <Button
        onClick={() => onClickGithubAuth()}
        loading={loadingGithubAuth}
        variant="filled"
        miw="15rem"
        size="compact-md"
        px="xl"
        color="#8d82ff"
      >
        GitHubでサインイン
      </Button>
      <Anchor onClick={() => onClickSignup()} size="sm">
        signup
      </Anchor>
    </Stack>
  </Paper>
);
