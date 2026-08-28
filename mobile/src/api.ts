import { API_ENDPOINTS } from "./config/api";
import { authStorage } from "./auth/storage";

export async function authenticatedFetch(
  url: string,
  options: RequestInit = {},
) {
  const token = await authStorage.getToken();
  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getCurrentPregnancy() {
  const response = await authenticatedFetch(API_ENDPOINTS.pregnancy);
  if (!response.ok) throw new Error("Unable to load pregnancy");
  return (await response.json()).pregnancy;
}
