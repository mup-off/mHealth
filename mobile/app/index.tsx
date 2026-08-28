import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { authStorage } from "../src/auth/storage";

export default function SplashScreen() {
  useEffect(() => {
    authStorage.getToken().then(async (token) => {
      if (!token) { router.replace("/login"); return; }
      try { const payload = JSON.parse(atob(token.split(".")[1])); router.replace(payload.user?.role === "admin" ? "/admin" : "/home"); }
      catch { router.replace("/login"); }
    });
  }, []);

  return <View style={styles.container}><Text style={styles.title}>mHealth</Text><Text style={styles.subtitle}>Maternal care, close at hand</Text><ActivityIndicator color="#0d9488" size="large" /></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f0fdfa" },
  title: { fontSize: 38, fontWeight: "700", color: "#0f766e" },
  subtitle: { marginTop: 8, marginBottom: 32, color: "#115e59", fontSize: 16 },
});
