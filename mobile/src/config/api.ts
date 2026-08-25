import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  extra?.apiUrl ??
  "http://localhost:5000";

export const API_ENDPOINTS = {
  health: `${API_URL}/api/health`,
  root: API_URL,
} as const;
