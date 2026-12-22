import { useEffect, useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { API_ENDPOINTS } from "../src/config/api";
import { getSessionUser, homeRouteFor } from "../src/auth/session";
import { authStorage } from "../src/auth/storage";
import { cancelAppointmentReminders } from "../src/notifications";

type User = { fullName: string; phone: string; preferredLanguage: string };

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { authStorage.getToken().then(async (token) => { if (!token) { router.replace("/login"); return; } const response = await fetch(API_ENDPOINTS.profile, { headers: { Authorization: `Bearer ${token}` } }); if (response.status === 401) { await authStorage.clearToken(); router.replace("/login"); return; } const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Unable to load profile"); setUser(data.user); }).catch((err) => setError(err instanceof Error ? err.message : "Unable to load profile")); }, []);
  async function goHome() { router.replace(homeRouteFor((await getSessionUser())?.role)); }
  async function logout() { await cancelAppointmentReminders().catch(() => undefined); await authStorage.clearToken(); router.replace("/login"); }
  return <View style={styles.container}><Pressable accessibilityLabel="Back to dashboard" style={styles.backButton} onPress={goHome}><Text style={styles.back}>‹</Text></Pressable><Text style={styles.title}>Your profile</Text>{!user && !error && <ActivityIndicator color="#0d9488" />}{error && <Text style={styles.error}>{error}</Text>}{user && <View style={styles.profile}><Text style={styles.label}>Name</Text><Text style={styles.value}>{user.fullName}</Text><Text style={styles.label}>Phone</Text><Text style={styles.value}>{user.phone}</Text><Text style={styles.label}>Preferred language</Text><Text style={styles.value}>{user.preferredLanguage}</Text></View>}<Pressable style={styles.button} onPress={logout}><Text style={styles.buttonText}>Sign out</Text></Pressable></View>;
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 24, backgroundColor: "#f0fdfa" }, backButton: { alignSelf: "flex-start", marginTop: 28, padding: 4 }, back: { color: "#0f766e", fontSize: 36, lineHeight: 38 }, title: { fontSize: 32, fontWeight: "700", color: "#134e4a", marginTop: 18, marginBottom: 28 }, profile: { backgroundColor: "#fff", borderRadius: 8, padding: 20, borderWidth: 1, borderColor: "#99f6e4" }, label: { color: "#64748b", fontSize: 13, marginTop: 12 }, value: { color: "#134e4a", fontSize: 18, fontWeight: "600", marginTop: 4 }, button: { backgroundColor: "#0f766e", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 24 }, buttonText: { color: "#fff", fontWeight: "700" }, error: { color: "#b91c1c" } });