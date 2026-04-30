import type { UserRole } from "./types";

export function resolveRole(role?: string): UserRole {
  return role === "CLIENT" ? "CLIENT" : "ADMIN";
}

export function roleQuery(role: UserRole) {
  return `?role=${role}`;
}

export function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
