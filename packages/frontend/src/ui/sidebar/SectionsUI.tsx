import { Accordion, ScrollArea } from "@mantine/core";
import type { ReactNode } from "react";
import styles from "./SectionsUI.module.css";

type SectionsUIProps = {
  defaultValue?: string[];
  children?: ReactNode;
};

export const SectionsUI = ({ defaultValue, children }: SectionsUIProps) => (
  <ScrollArea
    type="auto"
    classNames={{
      scrollbar: styles.scrollbar,
    }}
  >
    <Accordion
      variant="unstyled"
      order={3}
      multiple
      chevronPosition="left"
      defaultValue={defaultValue}
    >
      {children}
    </Accordion>
  </ScrollArea>
);
