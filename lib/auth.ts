import { api } from "./api";

export type Role = "delegator" | "collaborator" | "admin";

export type User = {
  id: string;
  lastName: string;
  firstNames: string;
  email: string;
  phone: string;
  profession: string;
  roles: Role[];
  createdAt: string;
};

// Pages d'arrivée après la connexion : à adapter si tes pages ont un autre nom
const DELEGATOR_HOME = "/offers";
const COLLABORATOR_HOME = "/tasks";

export function homePathFor(roles: Role[]): string {
  const isCollaboratorOnly = roles.includes("collaborator") && !roles.includes("delegator");
  return isCollaboratorOnly ? COLLABORATOR_HOME : DELEGATOR_HOME;
}

export const login = (identifier: string, password: string) =>
  api<User>("identity", "/sessions", {
    method: "POST",
    body: JSON.stringify({ identifier, password }),
  });