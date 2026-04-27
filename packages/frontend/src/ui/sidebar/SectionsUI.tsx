import { Accordion } from "@mantine/core";
import type { ReactNode } from "react";

type SectionsUIProps = {
  defaultValue?: string[];
  children?: ReactNode;
};

export const SectionsUI = ({ defaultValue, children }: SectionsUIProps) => (
  <Accordion
    variant="unstyled"
    order={3}
    multiple
    chevronPosition="left"
    defaultValue={defaultValue}
  >
    {children}
  </Accordion>
);
