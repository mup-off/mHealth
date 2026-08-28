import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  extra?.apiUrl ??
  "http://localhost:5000";

export const API_ENDPOINTS = {
  health: `${API_URL}/api/health`,
  login: `${API_URL}/api/auth/login`,
  register: `${API_URL}/api/auth/register`,
  profile: `${API_URL}/api/users/me`,
  pregnancy: `${API_URL}/api/pregnancies/current`,
  tips: `${API_URL}/api/health-tips`,
  adminOverview: `${API_URL}/api/admin/overview`,
  adminHealthWorkers: `${API_URL}/api/admin/health-workers`,
  adminAssignmentOptions: `${API_URL}/api/admin/assignment-options`,
  adminAssignments: `${API_URL}/api/admin/assignments`,
  appointments: `${API_URL}/api/appointments`,
  mothers: `${API_URL}/api/users/mothers`,
  root: API_URL,
} as const;
