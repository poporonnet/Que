import { Center } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { SignupCard } from "#/features/auth/components/SignupCard";
import * as v from "valibot";

const signupSearchSchema = v.object({
  redirect: v.optional(v.pipe(v.string(), v.url()))
})

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  validateSearch: signupSearchSchema
});

function SignupPage() {
  const { redirect } = Route.useSearch();

  return (
    <Center mih="100dvh" bg="#d9d9d9">
      <SignupCard redirect={redirect ?? "/"} />
    </Center>
  );
}
