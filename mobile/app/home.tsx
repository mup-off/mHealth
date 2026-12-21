import { useCallback, useEffect, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { ActivityIndicator, AppState, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { authenticatedFetch } from "../src/api";
import { API_ENDPOINTS } from "../src/config/api";
import { authStorage } from "../src/auth/storage";
import { fromDateValue } from "../src/dates";
import { Language, strings } from "../src/i18n";
import { refreshAppointmentReminders } from "../src/notifications";

type Pregnancy = { lastMenstrualPeriod?: string; expectedDueDate?: string } | null;

function weekFromLmp(value?: string) {
  const start = fromDateValue(value);
  if (!start) return null;
  const days = Math.floor((Date.now() - start.getTime()) / 86400000);
  return Math.min(40, Math.max(1, Math.floor(days / 7) + 1));
}

export default function HomeScreen() {
  const [language, setLanguage] = useState<Language>("en");
  const [pregnancy, setPregnancy] = useState<Pregnancy>();
  const [error, setError] = useState(false);
  const text = strings(language);
  useFocusEffect(useCallback(() => { setError(false); refreshAppointmentReminders().catch(() => undefined); authenticatedFetch(API_ENDPOINTS.pregnancy).then(async (response) => { if (response.status === 401) { await authStorage.clearToken(); router.replace("/login"); return; } if (!response.ok) throw new Error(); setPregnancy((await response.json()).pregnancy); }).catch(() => setError(true)); }, []));
  // Pick up new or changed visits when the app is reopened from the background.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") refreshAppointmentReminders().catch(() => undefined); });
    return () => subscription.remove();
  }, []);
  const week = weekFromLmp(pregnancy?.lastMenstrualPeriod);
  return <ScrollView contentContainerStyle={styles.container}><View style={styles.header}><View><Text style={styles.eyebrow}>mHealth</Text><Text style={styles.title}>{text.dashboard}</Text></View><Pressable onPress={() => setLanguage(language === "en" ? "rw" : "en")}><Text style={styles.language}>{language === "en" ? "RW" : "EN"}</Text></Pressable></View><Image source={{ uri: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1200&q=85" }} accessibilityLabel="Mother holding her baby" style={styles.maternalImage} />{error && <Text style={styles.error}>{text.retry}</Text>}{pregnancy === undefined && !error ? <ActivityIndicator color="#0d9488" /> : <><View style={styles.hero}><Text style={styles.heroLabel}>{text.currentWeek}</Text><Text style={styles.week}>{week ? `Week ${week}` : "--"}</Text><Text style={styles.heroText}>{pregnancy ? pregnancy.expectedDueDate ? `Due ${pregnancy.expectedDueDate}` : text.noPregnancy : text.noPregnancy}</Text></View><View style={styles.actions}><Pressable style={styles.action} onPress={() => router.push("/tracker")}><Text style={styles.actionTitle}>{text.tracker}</Text><Text style={styles.actionText}>{pregnancy ? text.currentWeek : text.startTracking}</Text></Pressable><Pressable style={styles.action} onPress={() => router.push({ pathname: "/tips", params: week ? { week: String(week) } : {} })}><Text style={styles.actionTitle}>{text.tips}</Text><Text style={styles.actionText}>{text.viewTips}</Text></Pressable></View></>}<Pressable onPress={() => router.push("/profile")}><Text style={styles.profile}>{text.profile}</Text></Pressable></ScrollView>;
}
const styles = StyleSheet.create({ container: { flexGrow: 1, padding: 24, paddingBottom: 40, backgroundColor: "#f0fdfa" }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginTop: 42, marginBottom: 18 }, eyebrow: { color: "#0f766e", fontWeight: "700", letterSpacing: 1 }, title: { color: "#134e4a", fontSize: 28, fontWeight: "700", marginTop: 5 }, language: { color: "#0f766e", fontWeight: "700", padding: 10, borderWidth: 1, borderColor: "#99f6e4", borderRadius: 8 }, maternalImage: { width: "100%", height: 190, borderRadius: 10, marginBottom: 18 }, hero: { backgroundColor: "#0f766e", borderRadius: 10, padding: 24, marginBottom: 18 }, heroLabel: { color: "#ccfbf1", fontSize: 14 }, week: { color: "#fff", fontSize: 42, fontWeight: "700", marginVertical: 8 }, heroText: { color: "#ccfbf1" }, actions: { gap: 12 }, action: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#99f6e4", borderRadius: 8, padding: 18 }, actionTitle: { color: "#134e4a", fontSize: 18, fontWeight: "700" }, actionText: { color: "#475569", marginTop: 6 }, profile: { color: "#0f766e", textAlign: "center", marginTop: 26 }, error: { color: "#b91c1c", marginBottom: 12 } });
