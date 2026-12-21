import { useCallback, useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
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
import { pageContainer } from "../src/pageLayout";
import { VisitForm } from "../src/VisitForm";

type Appointment = {
  healthWorkerId?: string | null;
  scheduledAt: string;
  purpose: string;
  notes?: string;
  status: string;
  motherName?: string;
};
type Visit = {
  visitDate: string;
  gestationalWeek?: number;
  findings?: string;
  nextVisitDate?: string;
};

export default function AppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [error, setError] = useState("");
  const [canRecord, setCanRecord] = useState(false);
  const load = useCallback(async () => {
    if (!id) return;
    await authenticatedFetch(`${API_ENDPOINTS.appointments}/${id}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load appointment");
        const data = await response.json();
        setAppointment(data.appointment);
        setVisits(data.visits);
        const user = await getSessionUser();
        setCanRecord(
          data.appointment.status !== "cancelled" &&
            (user?.role === "health_worker" ||
              (user?.role === "admin" && data.appointment.healthWorkerId === user.id)),
        );
      })
      .catch((err) => setError(err.message));
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      {!appointment && !error && <ActivityIndicator color="#0d9488" />}
      {error && <Text style={styles.error}>{error}</Text>}
      {appointment && (
        <>
          <Text style={styles.title}>{appointment.purpose}</Text>
          <Text style={styles.date}>
            {new Date(appointment.scheduledAt).toLocaleString()}
          </Text>
          {appointment.motherName && (
            <Text style={styles.meta}>For {appointment.motherName}</Text>
          )}
          <Text style={styles.status}>{appointment.status}</Text>
          {appointment.notes && (
            <Text style={styles.notes}>{appointment.notes}</Text>
          )}
          <Text style={styles.section}>ANC visits</Text>
          {visits.length === 0 ? (
            <Text style={styles.meta}>No visit notes recorded yet.</Text>
          ) : (
            visits.map((visit, index) => (
              <View style={styles.visit} key={`${visit.visitDate}-${index}`}>
                <Text style={styles.date}>{visit.visitDate}</Text>
                {visit.gestationalWeek && (
                  <Text style={styles.meta}>Week {visit.gestationalWeek}</Text>
                )}
                {visit.findings && (
                  <Text style={styles.notes}>{visit.findings}</Text>
                )}
                {visit.nextVisitDate && (
                  <Text style={styles.meta}>Next visit: {visit.nextVisitDate}</Text>
                )}
              </View>
            ))
          )}
          {canRecord && <VisitForm appointmentId={id} onSaved={load} />}
        </>
      )}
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
  title: { color: "#134e4a", fontSize: 30, fontWeight: "700", marginTop: 26 },
  date: { color: "#0f766e", fontWeight: "700", marginTop: 10 },
  meta: { color: "#475569", marginTop: 6 },
  status: {
    color: "#0f766e",
    fontWeight: "700",
    marginTop: 16,
    textTransform: "uppercase",
  },
  notes: { color: "#475569", lineHeight: 21, marginTop: 18 },
  section: {
    color: "#134e4a",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 34,
    marginBottom: 12,
  },
  visit: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
  },
  error: { color: "#b91c1c" },
});
