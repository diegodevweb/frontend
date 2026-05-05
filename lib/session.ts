import type { AuthSession, UserRole } from "./types";

export const AUTH_SESSION_STORAGE_KEY = "incident-tracker.auth-session";

export function resolveRole(role?: string): UserRole {
  return role === "CLIENT" ? "CLIENT" : "ADMIN";
}

export function roleQuery(role: UserRole) {
  return `?role=${role}`;
}

export function dashboardPathForRole(role: UserRole) {
  return `/dashboard/incidents${roleQuery(role)}`;
}

export function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function saveAuthSession(session: AuthSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    AUTH_SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

export function getAuthSession() {
  if (typeof window === "undefined") {
    return null;
  }

  const rawSession = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession) as AuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
}
