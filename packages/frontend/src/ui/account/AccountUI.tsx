import {
  Avatar,
  Group,
  Indicator,
  type MantineColor,
  Text,
} from "@mantine/core";

/** オンライン | 離席中 | オフライン | 取り込み中 | オンライン状態を隠す */
type AccountOnlineStatus = "online" | "idling" | "offline" | "busy" | "hiding";

export type AccountUIProps = {
  icon: string;
  name: string;
  status: AccountOnlineStatus;
};

/** Indicator の色を返す, undefined は非表示を意味する */
const getStatusColor = (
  status: AccountOnlineStatus,
): MantineColor | undefined => {
  switch (status) {
    case "online":
      return "green";
    case "idling":
      return "yellow";
    case "offline":
      return undefined;
    case "busy":
      return "red";
    case "hiding":
      return undefined;
  }
};

export const AccountUI = ({ icon, name, status }: AccountUIProps) => {
  const statusColor = getStatusColor(status);

  return (
    <Group gap="xs" wrap="nowrap">
      <Indicator
        inline
        position="bottom-end"
        size={14}
        offset={7}
        withBorder
        color={statusColor}
        disabled={statusColor == null}
      >
        <Avatar src={icon} size="2rem" />
      </Indicator>
      <Text mt={-2} truncate>
        {name}
      </Text>
    </Group>
  );
};
