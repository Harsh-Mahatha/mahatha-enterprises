"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ROLE_LABELS } from "@mahatha/config";
import type { ManagedUser, Role } from "@mahatha/types";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Modal, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/Modal";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";
import { FormField } from "@/components/forms/FormField";
import { ApiError } from "@/services/api/client";
import * as userService from "@/services/api/users";

export type UserFormModalProps = {
  /** Omit to create a new user. */
  user?: ManagedUser;
  assignableRoles: Role[];
  onClose: () => void;
};

export function UserFormModal({ user, assignableRoles, onClose }: UserFormModalProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [role, setRole] = useState<Role>(user?.role ?? "STAFF");
  const [active, setActive] = useState(user?.active ?? true);
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      user
        ? userService.updateUser(user.id, { name, username, role, active })
        : userService.createUser({ name, username, role, password }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(user ? "User updated." : "User created.");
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
          <ModalTitle>{user ? "Edit user" : "Add user"}</ModalTitle>
          <ModalDescription>
            {user
              ? "Saving signs this user out, so changes apply at their next sign-in."
              : "Give the username and password to your staff member."}
          </ModalDescription>
        </ModalHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField label="Name" htmlFor="userName" required>
            <Input id="userName" value={name} onChange={(event) => setName(event.target.value)} required />
          </FormField>
          <FormField label="Username" htmlFor="userUsername" required description="Used to sign in.">
            <Input
              id="userUsername"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoCapitalize="none"
              autoComplete="off"
              minLength={3}
              required
            />
          </FormField>
          <FormField label="Role" htmlFor="userRole" required>
            <Select value={role} onValueChange={(value) => setRole(value as Role)} disabled={user?.isSuperAdmin}>
              <SelectTrigger id="userRole">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {assignableRoles.map((option) => (
                  <SelectItem key={option} value={option}>
                    {ROLE_LABELS[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          {user ? (
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={active}
                onCheckedChange={(value) => setActive(value === true)}
                disabled={user.isSuperAdmin}
              />
              Active (can sign in)
            </label>
          ) : (
            <FormField label="Password" htmlFor="userPassword" required description="At least 8 characters.">
              <PasswordInput
                id="userPassword"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </FormField>
          )}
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
              {user ? "Save changes" : "Create user"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
