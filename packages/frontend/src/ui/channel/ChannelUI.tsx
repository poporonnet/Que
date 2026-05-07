import { Button, Indicator, Text } from "@mantine/core";
import { IconHash } from "@tabler/icons-react";
import styles from "./ChannelUI.module.css";

export type ChannelUIProps = {
  name: string;
  isUnread?: boolean;
  onClick: () => void;
};

export const ChannelUI = ({ name, isUnread, onClick }: ChannelUIProps) => (
  <Button
    component="a"
    onClick={onClick}
    leftSection={
      <Indicator color="orange" size={5} offset={2.5} disabled={!isUnread}>
        <IconHash />
      </Indicator>
    }
    variant="transparent"
    justify="left"
    c="white"
    px="0.5rem"
    fullWidth
    className={styles.container}
  >
    <Text>{name}</Text>
  </Button>
);
