import { useEffect, useState } from "react";
import { router } from "expo-router";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { authenticatedFetch } from "../src/api";
import { API_ENDPOINTS } from "../src/config/api";
import { authStorage } from "../src/auth/storage";
import { BrandLogo } from "../src/BrandLogo";

type Mother = { id: string; fullName: string; phone: string };
type Appointment = {
  id: string;
  motherId: string;
  motherName: string;
  scheduledAt: string;
  purpose: string;
  status: string;
  notes?: string;
};

export default function WorkerScreen() {
  const [mothers, setMothers] = useState<Mother[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedMother, setSelectedMother] = useState<Mother | null>(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [purpose, setPurpose] = useState("Routine ANC visit");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [showScheduledVisits, setShowScheduledVisits] = useState(true);

  async function load() {
    const [appointmentResponse, motherResponse] = await Promise.all([
      authenticatedFetch(API_ENDPOINTS.appointments),
      authenticatedFetch(API_ENDPOINTS.mothers),
    ]);
    if (!appointmentResponse.ok || !motherResponse.ok) {
      const failedResponse = !appointmentResponse.ok
        ? appointmentResponse
        : motherResponse;
      let details = "Unable to load dashboard";
      try {
        details = (await failedResponse.json()).error ?? details;
      } catch {
        /* keep the fallback */
      }
      throw new Error(details);
    }
    setAppointments((await appointmentResponse.json()).appointments);
    setMothers((await motherResponse.json()).users);
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message));
  }, []);

  const selectedMotherAppointments = selectedMother
    ? appointments
        .filter((appointment) => appointment.motherId === selectedMother.id)
        .sort(
          (a, b) =>
            new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime(),
        )
    : [];

  const nextMotherAppointment = selectedMotherAppointments.find(
    (appointment) =>
      appointment.status !== "completed" && appointment.status !== "cancelled",
  );

  function handleDateChange(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "set" && date) setScheduledAt(date.toISOString());
  }

  function webDateValue() {
    if (!scheduledAt) return "";
    const date = new Date(scheduledAt);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  async function schedule() {
    if (!selectedMother) return;
    setMessage("");
    const response = await authenticatedFetch(API_ENDPOINTS.appointments, {
      method: "POST",
      body: JSON.stringify({
        motherId: selectedMother.id,
        scheduledAt,
        purpose,
        notes,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error);
      return;
    }
    setMessage(`Appointment scheduled for ${selectedMother.fullName}`);
    setScheduledAt("");
    setNotes("");
    await load();
  }

  function getAvailableActions(status: string) {
    const allowedByStatus: Record<string, string[]> = {
      scheduled: ["confirmed", "cancelled"],
      confirmed: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };

    return allowedByStatus[status] ?? [];
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case "scheduled":
        return "Scheduled";
      case "confirmed":
        return "Confirmed";
      case "completed":
        return "Finished";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case "scheduled":
        return styles.statusScheduled;
      case "confirmed":
        return styles.statusConfirmed;
      case "completed":
        return styles.statusCompleted;
      case "cancelled":
        return styles.statusCancelled;
      default:
        return styles.statusScheduled;
    }
  }

  async function updateStatus(id: string, status: string) {
    setMessage("");
    const response = await authenticatedFetch(
      `${API_ENDPOINTS.appointments}/${id}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.error ?? "Unable to update appointment");
      return;
    }
    try {
      await load();
      setMessage(`Appointment ${status}`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to refresh dashboard",
      );
    }
  }
  async function logout() {
    await authStorage.clearToken();
    router.replace("/login");
  }

  return (
    <ScrollView
      contentContainerStyle={
        [
          styles.container,
          { width: "100%", maxWidth: 760, alignSelf: "center" },
        ] as never
      }
    >
      <View style={styles.header}>
        <BrandLogo />
        <Pressable onPress={logout}>
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>ANC appointments</Text>
      <Text style={styles.subtitle}>
        Select a mother to schedule an individual visit
      </Text>
      <Text style={styles.section}>Assigned mothers</Text>
      {mothers.length === 0 ? (
        <Text style={styles.empty}>No mothers assigned yet.</Text>
      ) : (
        mothers.map((mother) => (
          <Pressable
            style={[
              styles.motherRow,
              selectedMother?.id === mother.id && styles.selectedMother,
            ]}
            key={mother.id}
            onPress={() => {
              setSelectedMother(mother);
              setMessage("");
            }}
          >
            <View style={styles.motherAvatar}>
              <Text style={styles.motherAvatarText}>
                {mother.fullName.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.motherName}>{mother.fullName}</Text>
              <Text style={styles.meta}>{mother.phone}</Text>
            </View>
            <Text style={styles.choose}>
              {selectedMother?.id === mother.id ? "Selected" : "Select"}
            </Text>
          </Pressable>
        ))
      )}
      {selectedMother && (
        <View style={styles.form}>
          <View style={styles.formHeader}>
            <View>
              <Text style={styles.formTitle}>ANC overview</Text>
              <Text style={styles.formMother}>{selectedMother.fullName}</Text>
            </View>
            <Pressable onPress={() => setSelectedMother(null)}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Mother details</Text>
            <Text style={styles.summaryText}>Phone: {selectedMother.phone}</Text>
            <Text style={styles.summaryText}>
              Next ANC visit: {" "}
              {nextMotherAppointment
                ? `${new Date(nextMotherAppointment.scheduledAt).toLocaleString()} · ${nextMotherAppointment.status}`
                : "No upcoming visit scheduled"}
            </Text>
            <Text style={styles.summaryText}>
              Total visits tracked: {selectedMotherAppointments.length}
            </Text>
          </View>

          <Text style={styles.section}>Recent ANC activity</Text>
          {selectedMotherAppointments.length === 0 ? (
            <Text style={styles.emptySummary}>
              No ANC visits recorded for this mother yet.
            </Text>
          ) : (
            selectedMotherAppointments.slice(0, 3).map((appointment) => (
              <View key={appointment.id} style={styles.timelineCard}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelinePurpose}>{appointment.purpose}</Text>
                  <Text style={[styles.timelineStatus, getStatusColor(appointment.status)]}>
                    {getStatusLabel(appointment.status)}
                  </Text>
                </View>
                <Text style={styles.timelineDate}>
                  {new Date(appointment.scheduledAt).toLocaleString()}
                </Text>
                {appointment.notes ? (
                  <Text style={styles.timelineNotes}>{appointment.notes}</Text>
                ) : null}
              </View>
            ))
          )}

          <Text style={styles.formTitle}>New appointment</Text>
          <Text style={styles.label}>Date and time</Text>
          {Platform.OS === "web" ? (
            <input
              aria-label="Appointment date and time"
              type="datetime-local"
              value={webDateValue()}
              onChange={(event) =>
                setScheduledAt(
                  new Date(event.currentTarget.value).toISOString(),
                )
              }
              style={webDateInputStyle}
            />
          ) : (
            <DateTimePicker
              value={scheduledAt ? new Date(scheduledAt) : new Date()}
              mode="datetime"
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          )}
          <TextInput
            style={styles.input}
            placeholder="Visit purpose"
            value={purpose}
            onChangeText={setPurpose}
          />
          <TextInput
            style={styles.input}
            placeholder="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
          />
          <Pressable style={styles.button} onPress={schedule}>
            <Text style={styles.buttonText}>Schedule visit</Text>
          </Pressable>
        </View>
      )}
      {message && <Text style={styles.message}>{message}</Text>}
      <Pressable
        style={styles.sectionLink}
        onPress={() => setShowScheduledVisits((current) => !current)}
      >
        <Text style={styles.section}>Scheduled visits</Text>
        <Text style={styles.sectionAction}>
          {showScheduledVisits ? "Hide" : "View"}
        </Text>
      </Pressable>
      {showScheduledVisits &&
        (appointments.length === 0 ? (
          <Text style={styles.empty}>No scheduled visits yet.</Text>
        ) : (
          appointments.map((appointment) => {
            const availableActions = getAvailableActions(appointment.status);

            return (
              <View style={styles.card} key={appointment.id}>
                <Text style={styles.purpose}>{appointment.purpose}</Text>
                <Text style={styles.meta}>
                  {appointment.motherName} ·{" "}
                  {new Date(appointment.scheduledAt).toLocaleString()}
                </Text>
                <Text style={[styles.status, getStatusColor(appointment.status)]}>
                  {getStatusLabel(appointment.status)}
                </Text>
                {availableActions.length > 0 && (
                  <View style={styles.actions}>
                    {availableActions.includes("confirmed") && (
                      <Pressable
                        onPress={() => updateStatus(appointment.id, "confirmed")}
                      >
                        <Text style={styles.action}>Confirm</Text>
                      </Pressable>
                    )}
                    {availableActions.includes("completed") && (
                      <Pressable
                        onPress={() => updateStatus(appointment.id, "completed")}
                      >
                        <Text style={styles.action}>Complete</Text>
                      </Pressable>
                    )}
                    {availableActions.includes("cancelled") && (
                      <Pressable
                        onPress={() => updateStatus(appointment.id, "cancelled")}
                      >
                        <Text style={styles.cancel}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            );
          })
        ))}
    </ScrollView>
  );
}

const webDateInputStyle = {
  boxSizing: "border-box" as const,
  width: "100%",
  backgroundColor: "#fff",
  border: "1px solid #cbded9",
  padding: 13,
  marginBottom: 6,
  fontSize: 15,
};
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 42,
    paddingBottom: 48,
    backgroundColor: "#f7faf9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  signOut: { color: "#b45309", fontWeight: "700" },
  title: { color: "#123b3a", fontSize: 30, fontWeight: "800", marginTop: 28 },
  subtitle: { color: "#64748b", marginTop: 5, marginBottom: 24 },
  section: {
    color: "#123b3a",
    fontSize: 20,
    fontWeight: "800",
  },
  sectionLink: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
    paddingRight: 4,
  },
  sectionAction: {
    color: "#0f766e",
    fontWeight: "700",
    fontSize: 14,
  },
  motherRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 14,
    marginBottom: 8,
  },
  selectedMother: { borderColor: "#0d9488", backgroundColor: "#e9f8f4" },
  motherAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#0d9488",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  motherAvatarText: { color: "#fff", fontWeight: "800" },
  motherName: { color: "#123b3a", fontWeight: "800" },
  meta: { color: "#64748b", marginTop: 5 },
  choose: { color: "#0f766e", fontWeight: "700", marginLeft: "auto" },
  empty: { color: "#64748b" },
  form: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#0d9488",
    padding: 18,
    marginTop: 16,
  },
  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  formTitle: { color: "#123b3a", fontSize: 19, fontWeight: "800" },
  formMother: { color: "#0f766e", fontWeight: "700", marginTop: 4 },
  close: { color: "#b91c1c", fontWeight: "700" },
  summaryBox: {
    backgroundColor: "#f0fdfa",
    borderWidth: 1,
    borderColor: "#99f6e4",
    padding: 14,
    marginBottom: 18,
    borderRadius: 10,
  },
  summaryLabel: {
    color: "#123b3a",
    fontWeight: "800",
    fontSize: 15,
    marginBottom: 8,
  },
  summaryText: { color: "#334155", marginBottom: 6 },
  emptySummary: { color: "#64748b", marginBottom: 14 },
  timelineCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
  },
  timelineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  timelinePurpose: { color: "#123b3a", fontWeight: "700", flexShrink: 1 },
  timelineStatus: {
    color: "#0f766e",
    fontWeight: "700",
    textTransform: "uppercase",
    fontSize: 11,
  },
  timelineDate: { color: "#64748b", marginTop: 6 },
  timelineNotes: { color: "#475569", marginTop: 8, lineHeight: 19 },
  label: { color: "#123b3a", fontWeight: "700", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#cbded9",
    padding: 13,
    marginBottom: 14,
    fontSize: 15,
  },
  button: { backgroundColor: "#0d9488", padding: 15, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700" },
  message: { color: "#0f766e", marginTop: 14 },
  card: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#d7e8e4",
    paddingVertical: 16,
  },
  purpose: { color: "#123b3a", fontWeight: "800", fontSize: 17 },
  status: {
    textTransform: "uppercase",
    fontWeight: "700",
    fontSize: 12,
    marginTop: 8,
  },
  statusScheduled: { color: "#b45309" },
  statusConfirmed: { color: "#2563eb" },
  statusCompleted: { color: "#15803d" },
  statusCancelled: { color: "#b91c1c" },
  actions: { flexDirection: "row", gap: 18, marginTop: 12 },
  action: { color: "#0f766e", fontWeight: "700" },
  cancel: { color: "#b91c1c", fontWeight: "700" },
});
