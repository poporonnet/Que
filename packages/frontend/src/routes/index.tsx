import { AppShell, Text, Title } from "@mantine/core";
import { IconChevronsRight } from "@tabler/icons-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <AppShell padding="lg">
      <AppShell.Main>
        <Title order={1}>Que</Title>
        <Text>Poporon Network</Text>
        <IconChevronsRight />
      </AppShell.Main>
    </AppShell>
  );
}
