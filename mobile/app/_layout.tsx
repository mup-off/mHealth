import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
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
      </Stack>
    </>
  );
}
