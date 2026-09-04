import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { usePathname } from "expo-router";
import { AppShell } from "../src/AppShell";

export default function RootLayout() {
  const pathname = usePathname();
  const shellRoutes = [
    "/home", "/tracker", "/tips", "/admin", "/recent-activity",
    "/appointments", "/appointment", "/worker", "/assignments", "/profile",
    "/register-worker",
  ];
  const showShell = shellRoutes.some((route) => pathname === route);
  const stack = (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: "#0d9488" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "600" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="home" />
      <Stack.Screen name="tracker" />
      <Stack.Screen name="tips" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="recent-activity" />
      <Stack.Screen name="appointments" />
      <Stack.Screen name="appointment" />
      <Stack.Screen name="worker" />
      <Stack.Screen name="assignments" />
      <Stack.Screen name="register-worker" />
    </Stack>
  );
  return (
    <>
      <StatusBar style="light" />
      {showShell ? <AppShell>{stack}</AppShell> : stack}
    </>
  );
}
