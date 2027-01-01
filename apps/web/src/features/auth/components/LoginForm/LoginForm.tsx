"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightIcon } from "@solar-icons/react/linear/arrow-right";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { FormField } from "@/components/forms/FormField";
import { ApiError } from "@/services/api/client";
import { useAuth } from "@/features/auth/context";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FormField label="Username" htmlFor="username">
        <Input
          id="username"
          className="h-12 sm:text-base"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </FormField>
      <FormField label="Password" htmlFor="password">
        <PasswordInput
          id="password"
          className="h-12 sm:text-base"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </FormField>
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" loading={submitting} size="lg" className="mt-2 h-[3.25rem]">
        Sign in {!submitting && <ArrowRightIcon />}
      </Button>
    </form>
  );
}
