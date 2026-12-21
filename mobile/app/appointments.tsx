import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { authenticatedFetch } from "../src/api";
import { API_ENDPOINTS } from "../src/config/api";
import { getSessionUser } from "../src/auth/session";
import { syncAppointmentReminders } from "../src/notifications";
import { pageContainer } from "../src/pageLayout";

type Appointment = {
  id: string;
  scheduledAt: string;
  purpose: string;
  notes?: string;
  status: string;
  motherName?: string;
};

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    authenticatedFetch(API_ENDPOINTS.appointments)
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load appointments");
        const data = await response.json();
        setAppointments(data.appointments);
        // Reminders are for the mother, not for the health worker viewing the list.
        // A notification problem must not hide the appointments.
        if ((await getSessionUser())?.role === "user") {
          await syncAppointmentReminders(data.appointments).catch(() => undefined);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      <View style={styles.header}>
        <Text style={styles.title}>Appointments</Text>
      </View>
      {loading && <ActivityIndicator color="#0d9488" />}
      {error && <Text style={styles.error}>{error}</Text>}
      {!loading && !error && appointments.length === 0 && (
        <Text style={styles.empty}>No appointments scheduled.</Text>
      )}
      {appointments.map((item) => (
        <Pressable
          key={item.id}
          style={styles.card}
          onPress={() =>
            router.push({ pathname: "/appointment", params: { id: item.id } })
          }
        >
          <Text style={styles.date}>
            {new Date(item.scheduledAt).toLocaleString()}
          </Text>
          <Text style={styles.purpose}>{item.purpose}</Text>
          {item.motherName && (
            <Text style={styles.meta}>{item.motherName}</Text>
          )}
          <Text
            style={[
              styles.status,
              item.status === "cancelled" && styles.cancelled,
            ]}
          >
            {item.status}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 42,
    backgroundColor: "#f0fdfa",
  },
  header: { gap: 16, marginBottom: 24 },
  title: { color: "#134e4a", fontSize: 30, fontWeight: "700" },
  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 18,
    marginBottom: 12,
  },
  date: { color: "#0f766e", fontWeight: "700" },
  purpose: { color: "#134e4a", fontSize: 19, fontWeight: "700", marginTop: 8 },
  meta: { color: "#475569", marginTop: 5 },
  status: {
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 12,
    textTransform: "uppercase",
  },
  cancelled: { color: "#b91c1c" },
  empty: { color: "#64748b" },
  error: { color: "#b91c1c" },
});
