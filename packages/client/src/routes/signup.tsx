import { Center } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";
import { SignupCard } from "#/features/auth/components/SignupCard";

const signupSearchSchema = v.object({
  redirect: v.optional(v.pipe(v.string())),
});

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  validateSearch: signupSearchSchema,
});

function SignupPage() {
  const { redirect } = Route.useSearch();

  return (
    <Center mih="100dvh" bg="#d9d9d9">
      <SignupCard redirectTo={redirect ?? "/"} />
    </Center>
  );
}
