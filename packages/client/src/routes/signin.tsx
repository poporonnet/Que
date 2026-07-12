import { Center } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { SigninCard } from "#/features/auth/components/SigninCard";

export const Route = createFileRoute("/signin")({
  component: SigninPage,
});

function SigninPage() {
  return (
    <Center mih="100dvh" bg="#d9d9d9">
      <SigninCard />
    </Center>
  );
}
