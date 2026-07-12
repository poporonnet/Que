import { Center } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { SignupCard } from "#/features/auth/components/SignupCard";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  return (
    <Center mih="100dvh" bg="#d9d9d9">
      <SignupCard />
    </Center>
  );
}
