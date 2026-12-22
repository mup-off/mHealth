import { authStorage } from "./storage";

export type SessionUser = {
  id: string;
  fullName?: string;
  username?: string;
  role: "user" | "health_worker" | "admin";
};

// Reads the signed-in user from the stored token. Only use this to choose what to
// show: the API checks the role itself on every request.
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = await authStorage.getToken();
  if (!token) return null;
  try {
    // JWTs use the URL-safe base64 alphabet, which atob does not accept.
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).user ?? null;
  } catch {
    return null;
  }
}

export function homeRouteFor(role?: string) {
  if (role === "admin") return "/admin" as const;
  if (role === "health_worker") return "/worker" as const;
  return "/home" as const;
}
