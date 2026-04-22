import { AppShell, Text, Title } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <AppShell padding="lg">
      <AppShell.Main>
        <Title order={1}>Que</Title>
        <Text>Poporon Network</Text>
      </AppShell.Main>
    </AppShell>
  );
}
