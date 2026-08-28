import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { authenticatedFetch } from "../src/api";
import { API_ENDPOINTS } from "../src/config/api";
import { authStorage } from "../src/auth/storage";
import { Language, strings } from "../src/i18n";
import { BrandLogo } from "../src/BrandLogo";
import { scheduleAppointmentReminder } from "../src/notifications";
import { pageContainer } from "../src/pageLayout";

type Pregnancy = {
  lastMenstrualPeriod?: string;
  expectedDueDate?: string;
} | null;
type Appointment = {
  id: string;
  scheduledAt: string;
  purpose: string;
  status: string;
};

function weekFromLmp(value?: string) {
  if (!value) return null;
  const days = Math.floor(
    (Date.now() - new Date(`${value}T00:00:00`).getTime()) / 86400000,
  );
  return Math.min(40, Math.max(1, Math.floor(days / 7) + 1));
}

export default function HomeScreen() {
  const [language, setLanguage] = useState<Language>("en");
  const [pregnancy, setPregnancy] = useState<Pregnancy>();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");
  const text = strings(language);
  useEffect(() => {
    authenticatedFetch(API_ENDPOINTS.pregnancy)
      .then(async (response) => {
        if (response.status === 401) {
          await authStorage.clearToken();
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error();
        setPregnancy((await response.json()).pregnancy);
      })
      .catch(() => setError(true));
    authenticatedFetch(API_ENDPOINTS.appointments)
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        const upcoming = data.appointments
          .filter(
            (item: Appointment) =>
              item.status !== "cancelled" &&
              new Date(item.scheduledAt) > new Date(),
          )
          .sort(
            (a: Appointment, b: Appointment) =>
              new Date(a.scheduledAt).getTime() -
              new Date(b.scheduledAt).getTime(),
          );
        setAppointments(upcoming);
        await Promise.all(
          upcoming.map((item: Appointment) =>
            scheduleAppointmentReminder(
              item.id,
              item.purpose,
              item.scheduledAt,
            ).catch(() => undefined),
          ),
        );
      })
      .catch(() => undefined);
  }, []);
  const week = weekFromLmp(pregnancy?.lastMenstrualPeriod);
  async function enableReminders() {
    setReminderMessage("");
    if (!appointments.length) {
      setReminderMessage("No upcoming appointments to remind you about.");
      return;
    }
    await Promise.all(
      appointments.map((item) =>
        scheduleAppointmentReminder(
          item.id,
          item.purpose,
          item.scheduledAt,
        ).catch(() => undefined),
      ),
    );
    setReminderMessage("Appointment reminders enabled");
  }
  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      <View style={styles.header}>
        <View>
          <BrandLogo />
          <Text style={styles.title}>{text.dashboard}</Text>
        </View>
        <Pressable onPress={() => setLanguage(language === "en" ? "rw" : "en")}>
          <Text style={styles.language}>{language === "en" ? "RW" : "EN"}</Text>
        </Pressable>
      </View>
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1200&q=85",
        }}
        accessibilityLabel="Mother holding her baby"
        style={styles.maternalImage}
      />
      {error && <Text style={styles.error}>{text.retry}</Text>}
      {pregnancy === undefined && !error ? (
        <ActivityIndicator color="#0d9488" />
      ) : (
        <>
          <View style={styles.hero}>
            <Text style={styles.heroLabel}>{text.currentWeek}</Text>
            <Text style={styles.week}>{week ? `Week ${week}` : "--"}</Text>
            <Text style={styles.heroText}>
              {pregnancy
                ? pregnancy.expectedDueDate
                  ? `Due ${pregnancy.expectedDueDate}`
                  : text.noPregnancy
                : text.noPregnancy}
            </Text>
          </View>
          <View style={styles.reminderCard}>
            <View style={styles.reminderHeader}>
              <Text style={styles.reminderTitle}>Appointment reminders</Text>
              <Text style={styles.bell}>!</Text>
            </View>
            {appointments.length ? (
              <>
                <Text style={styles.reminderDate}>
                  {new Date(appointments[0].scheduledAt).toLocaleString()}
                </Text>
                <Text style={styles.reminderPurpose}>
                  {appointments[0].purpose}
                </Text>
                <Text style={styles.reminderText}>
                  You will be reminded 24 hours before your visit.
                </Text>
              </>
            ) : (
              <Text style={styles.reminderText}>No upcoming appointments.</Text>
            )}
            <Pressable style={styles.reminderButton} onPress={enableReminders}>
              <Text style={styles.reminderButtonText}>Enable reminders</Text>
            </Pressable>
            {reminderMessage && (
              <Text style={styles.reminderMessage}>{reminderMessage}</Text>
            )}
            <Pressable onPress={() => router.push("/appointments")}>
              <Text style={styles.viewAppointments}>View all appointments</Text>
            </Pressable>
          </View>
          <View style={styles.actions}>
            <Pressable
              style={styles.action}
              onPress={() => router.push("/tracker")}
            >
              <Text style={styles.actionTitle}>{text.tracker}</Text>
              <Text style={styles.actionText}>
                {pregnancy ? text.currentWeek : text.startTracking}
              </Text>
            </Pressable>
            <Pressable
              style={styles.action}
              onPress={() =>
                router.push({
                  pathname: "/tips",
                  params: week ? { week: String(week) } : {},
                })
              }
            >
              <Text style={styles.actionTitle}>{text.tips}</Text>
              <Text style={styles.actionText}>{text.viewTips}</Text>
            </Pressable>
          </View>
        </>
      )}
      <Pressable onPress={() => router.push("/profile")}>
        <Text style={styles.profile}>{text.profile}</Text>
      </Pressable>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 40,
    backgroundColor: "#f0fdfa",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 42,
    marginBottom: 18,
  },
  title: { color: "#134e4a", fontSize: 28, fontWeight: "700", marginTop: 10 },
  language: {
    color: "#0f766e",
    fontWeight: "700",
    padding: 10,
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
  },
  maternalImage: {
    width: "100%",
    height: 190,
    borderRadius: 10,
    marginBottom: 18,
  },
  hero: {
    backgroundColor: "#0f766e",
    borderRadius: 10,
    padding: 24,
    marginBottom: 18,
  },
  heroLabel: { color: "#ccfbf1", fontSize: 14 },
  week: { color: "#fff", fontSize: 42, fontWeight: "700", marginVertical: 8 },
  heroText: { color: "#ccfbf1" },
  reminderCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 10,
    padding: 18,
    marginBottom: 18,
  },
  reminderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reminderTitle: { color: "#134e4a", fontSize: 18, fontWeight: "700" },
  bell: {
    color: "#fff",
    backgroundColor: "#0d9488",
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "800",
  },
  reminderDate: { color: "#0f766e", fontWeight: "700", marginTop: 12 },
  reminderPurpose: {
    color: "#134e4a",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 5,
  },
  reminderText: { color: "#64748b", marginTop: 8 },
  reminderButton: {
    backgroundColor: "#0d9488",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 14,
  },
  reminderButtonText: { color: "#fff", fontWeight: "700" },
  reminderMessage: { color: "#0f766e", marginTop: 10, textAlign: "center" },
  viewAppointments: {
    color: "#0f766e",
    fontWeight: "700",
    textAlign: "center",
    marginTop: 14,
  },
  actions: { gap: 12 },
  action: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 18,
  },
  actionTitle: { color: "#134e4a", fontSize: 18, fontWeight: "700" },
  actionText: { color: "#475569", marginTop: 6 },
  profile: { color: "#0f766e", textAlign: "center", marginTop: 26 },
  error: { color: "#b91c1c", marginBottom: 12 },
});
