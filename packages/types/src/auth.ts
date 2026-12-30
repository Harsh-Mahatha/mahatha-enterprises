export type Role = "ADMIN" | "MANAGER" | "STAFF";

export type AuthUser = {
  id: string;
  name: string;
  username: string;
  role: Role;
  isSuperAdmin: boolean;
};

export type ManagedUser = AuthUser & {
  active: boolean;
  createdAt: string;
};

/** The user a record was created by. Null on records made before this was tracked. */
export type UserRef = { id: string; name: string };
