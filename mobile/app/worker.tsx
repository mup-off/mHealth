import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { authenticatedFetch } from "../src/api";
import { API_ENDPOINTS } from "../src/config/api";
import { authStorage } from "../src/auth/storage";
import { BrandLogo } from "../src/BrandLogo";

type Mother = { id: string; fullName: string; phone: string };
type Appointment = { id: string; motherName: string; scheduledAt: string; purpose: string; status: string };

export default function WorkerScreen() {
  const [mothers, setMothers] = useState<Mother[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [motherId, setMotherId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [purpose, setPurpose] = useState("Routine ANC visit");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const [appointmentResponse, motherResponse] = await Promise.all([authenticatedFetch(API_ENDPOINTS.appointments), authenticatedFetch(API_ENDPOINTS.mothers)]);
    if (!appointmentResponse.ok || !motherResponse.ok) throw new Error("Unable to load dashboard");
    setAppointments((await appointmentResponse.json()).appointments);
    setMothers((await motherResponse.json()).users);
  }
  useEffect(() => { load().catch((err) => setMessage(err.message)); }, []);
  async function schedule() { setMessage(""); const response = await authenticatedFetch(API_ENDPOINTS.appointments, { method: "POST", body: JSON.stringify({ motherId, scheduledAt, purpose, notes }) }); const data = await response.json(); if (!response.ok) { setMessage(data.error); return; } setMessage("Appointment scheduled"); setMotherId(""); setScheduledAt(""); setNotes(""); load(); }
  async function updateStatus(id: string, status: string) { await authenticatedFetch(`${API_ENDPOINTS.appointments}/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }); load(); }
  async function logout() { await authStorage.clearToken(); router.replace("/login"); }

  return <ScrollView contentContainerStyle={styles.container}><View style={styles.header}><BrandLogo /><Pressable onPress={logout}><Text style={styles.signOut}>Sign out</Text></Pressable></View><Text style={styles.title}>ANC appointments</Text><Text style={styles.subtitle}>Schedule and manage maternal care visits</Text><View style={styles.mothersCard}><Text style={styles.section}>Assigned mothers</Text>{mothers.length === 0 ? <Text style={styles.empty}>No mothers assigned yet.</Text> : mothers.map((mother) => <View style={styles.motherRow} key={mother.id}><View style={styles.motherAvatar}><Text style={styles.motherAvatarText}>{mother.fullName.slice(0, 1).toUpperCase()}</Text></View><View><Text style={styles.motherName}>{mother.fullName}</Text><Text style={styles.meta}>{mother.phone}</Text></View></View>)}</View><View style={styles.form}><Text style={styles.label}>Mother ID</Text><TextInput style={styles.input} placeholder={mothers.length ? mothers.map((mother) => `${mother.fullName} (${mother.id})`).join(" | ") : "Paste mother ID"} value={motherId} onChangeText={setMotherId} /><Text style={styles.label}>Date and time</Text><TextInput style={styles.input} placeholder="2026-09-01T09:00:00Z" value={scheduledAt} onChangeText={setScheduledAt} /><TextInput style={styles.input} placeholder="Visit purpose" value={purpose} onChangeText={setPurpose} /><TextInput style={styles.input} placeholder="Notes (optional)" value={notes} onChangeText={setNotes} /><Pressable style={styles.button} onPress={schedule}><Text style={styles.buttonText}>Schedule visit</Text></Pressable></View>{message && <Text style={styles.message}>{message}</Text>}<Text style={styles.section}>Scheduled visits</Text>{appointments.map((appointment) => <View style={styles.card} key={appointment.id}><Text style={styles.purpose}>{appointment.purpose}</Text><Text style={styles.meta}>{appointment.motherName} · {new Date(appointment.scheduledAt).toLocaleString()}</Text><Text style={styles.status}>{appointment.status}</Text><View style={styles.actions}><Pressable onPress={() => updateStatus(appointment.id, "confirmed")}><Text style={styles.action}>Confirm</Text></Pressable><Pressable onPress={() => updateStatus(appointment.id, "completed")}><Text style={styles.action}>Complete</Text></Pressable><Pressable onPress={() => updateStatus(appointment.id, "cancelled")}><Text style={styles.cancel}>Cancel</Text></Pressable></View></View>)}</ScrollView>;
}

const styles = StyleSheet.create({ container: { flexGrow: 1, padding: 24, paddingTop: 42, paddingBottom: 48, backgroundColor: "#f7faf9" }, header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, signOut: { color: "#b45309", fontWeight: "700" }, title: { color: "#123b3a", fontSize: 30, fontWeight: "800", marginTop: 28 }, subtitle: { color: "#64748b", marginTop: 5, marginBottom: 24 }, mothersCard: { backgroundColor: "#e9f8f4", borderWidth: 1, borderColor: "#b8e6dc", padding: 18, marginBottom: 18 }, section: { color: "#123b3a", fontSize: 20, fontWeight: "800", marginTop: 28, marginBottom: 12 }, motherRow: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: "#c8ebe3", paddingVertical: 11 }, motherAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#0d9488", alignItems: "center", justifyContent: "center", marginRight: 10 }, motherAvatarText: { color: "#fff", fontWeight: "800" }, motherName: { color: "#123b3a", fontWeight: "800" }, empty: { color: "#64748b" }, form: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#d7e8e4", padding: 18 }, label: { color: "#123b3a", fontWeight: "700", marginBottom: 6 }, input: { borderWidth: 1, borderColor: "#cbded9", padding: 13, marginBottom: 14, fontSize: 15 }, button: { backgroundColor: "#0d9488", padding: 15, alignItems: "center" }, buttonText: { color: "#fff", fontWeight: "700" }, message: { color: "#0f766e", marginTop: 14 }, card: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#d7e8e4", paddingVertical: 16 }, purpose: { color: "#123b3a", fontWeight: "800", fontSize: 17 }, meta: { color: "#64748b", marginTop: 5 }, status: { color: "#0f766e", textTransform: "uppercase", fontWeight: "700", fontSize: 12, marginTop: 8 }, actions: { flexDirection: "row", gap: 18, marginTop: 12 }, action: { color: "#0f766e", fontWeight: "700" }, cancel: { color: "#b91c1c", fontWeight: "700" } });
