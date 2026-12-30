"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import type { ManagedUser } from "@mahatha/types";
import { Button } from "@/components/ui/Button";
import { Modal, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/Modal";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { toast } from "@/components/ui/Toast";
import { FormField } from "@/components/forms/FormField";
import { ApiError } from "@/services/api/client";
import * as userService from "@/services/api/users";

export function ResetPasswordModal({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: () => userService.resetPassword(user.id, password),
    onSuccess: () => {
      toast.success(`Password reset for ${user.name}.`);
      onClose();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <Modal open onOpenChange={(open) => !open && onClose()}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Reset password</ModalTitle>
          <ModalDescription>
            Set a new password for {user.name} ({user.username}). They will be signed out.
          </ModalDescription>
        </ModalHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField label="New password" htmlFor="resetPassword" required description="At least 8 characters.">
            <PasswordInput
              id="resetPassword"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </FormField>
          {mutation.error ? (
            <p className="text-sm text-destructive">
              {mutation.error instanceof ApiError ? mutation.error.message : "Something went wrong. Please try again."}
            </p>
          ) : null}
          <ModalFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              Reset password
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
