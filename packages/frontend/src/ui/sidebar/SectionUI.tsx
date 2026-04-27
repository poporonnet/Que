import { Accordion } from "@mantine/core";
import type { ReactNode } from "react";

export type SectionUIProps = {
  title: string;
  children?: ReactNode;
};

export const SectionUI = ({ title, children }: SectionUIProps) => (
  <Accordion.Item key={title} value={title}>
    <Accordion.Control fz="xs">{title}</Accordion.Control>
    <Accordion.Panel>{children}</Accordion.Panel>
  </Accordion.Item>
);
