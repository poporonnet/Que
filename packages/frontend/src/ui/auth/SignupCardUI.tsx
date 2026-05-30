import {
  Button,
  Group,
  Paper,
  Stack,
  TextInput,
  Timeline,
  Title,
} from "@mantine/core";
import { IconBrandGithub, IconCheck } from "@tabler/icons-react";
import { useMemo } from "react";
import styles from "./SignupCardUI.module.css";
import { TimelineItemBody } from "./TimelineItemBody";

export type SignupCardUIProps = {
  title: string;
  githubAccountName?: string;
  onClickGithubAuth: () => void;
  loadingGithubAuth?: boolean;
  accountName?: string;
  onChangeAccountName: (value: string) => void;
  nickname?: string;
  onChangeNickname: (value: string) => void;
  onClickCreateAccount: () => void;
  loadingCreateAccount?: boolean;
};

export const SignupCardUI = ({
  title,
  githubAccountName,
  onClickGithubAuth,
  loadingGithubAuth,
  accountName,
  onChangeAccountName,
  nickname,
  onChangeNickname,
  onClickCreateAccount,
  loadingCreateAccount,
}: SignupCardUIProps) => {
  const isAuthed = githubAccountName != null;
  const activeStep = useMemo((): number | undefined => {
    if (!isAuthed) return undefined;
    if (!(accountName && accountName.length > 0)) return 0;
    if (!loadingCreateAccount) return 1;

    return 2;
  }, [isAuthed, accountName, loadingCreateAccount]);

  return (
    <Paper shadow="md" withBorder px="5rem" py="xl" w="fit-content">
      <Stack align="center" gap="xl">
        <Title order={2} size="lg">
          {title}
        </Title>
        <Group>
          <Timeline
            active={activeStep}
            bulletSize="2rem"
            lineWidth={2}
            color="#8d82ff"
            classNames={{
              itemBullet: styles.bullet,
            }}
          >
            <Timeline.Item bullet={<IconCheck />}>
              <TimelineItemBody
                title="ステップ1"
                description="アカウントを認証"
              >
                <Stack gap={0} align="center">
                  <Button
                    onClick={() => onClickGithubAuth()}
                    loading={loadingGithubAuth}
                    variant={isAuthed ? "light" : "outline"}
                    w="15rem"
                    size="compact-md"
                    px="xl"
                    color="#8d82ff"
                    leftSection={<IconBrandGithub />}
                  >
                    {isAuthed ? `${githubAccountName}で連携中` : "GitHubで認証"}
                  </Button>
                </Stack>
              </TimelineItemBody>
            </Timeline.Item>
            <Timeline.Item bullet={<IconCheck />}>
              <TimelineItemBody
                title="ステップ2"
                description="プロフィールを入力"
              >
                <TextInput
                  value={accountName}
                  onChange={(event) =>
                    onChangeAccountName(event.currentTarget.value)
                  }
                  required
                  label="アカウント名"
                  description="半角英数字とアンダーバーのみを使用してください。"
                  w="15rem"
                />
                <TextInput
                  value={nickname}
                  onChange={(event) =>
                    onChangeNickname(event.currentTarget.value)
                  }
                  label="ニックネーム"
                  description="他のユーザーに表示される名前です。任意の文字が使えます。"
                  w="15rem"
                />
              </TimelineItemBody>
            </Timeline.Item>
            <Timeline.Item bullet={<IconCheck />}>
              <TimelineItemBody
                title="ステップ3"
                description="アカウントを作成"
              >
                <Button
                  onClick={() => onClickCreateAccount()}
                  loading={loadingCreateAccount}
                  variant="filled"
                  w="15rem"
                  size="compact-md"
                  px="xl"
                  color="#8d82ff"
                >
                  アカウントを作成
                </Button>
              </TimelineItemBody>
            </Timeline.Item>
          </Timeline>
        </Group>
      </Stack>
    </Paper>
  );
};
