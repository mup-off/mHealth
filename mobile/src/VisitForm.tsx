import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { authenticatedFetch } from "./api";
import { API_ENDPOINTS } from "./config/api";
import { DateField } from "./DateField";
import { toDateValue } from "./dates";

type Props = { appointmentId: string; onSaved: () => Promise<void> };

export function VisitForm({ appointmentId, onSaved }: Props) {
  const [visitDate, setVisitDate] = useState(new Date());
  const [week, setWeek] = useState("");
  const [findings, setFindings] = useState("");
  const [nextVisit, setNextVisit] = useState<Date | null>(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  function show(text: string, isError: boolean) {
    setFailed(isError);
    setMessage(text);
  }

  async function save() {
    const gestationalWeek = week.trim() ? Number(week) : undefined;
    if (
      gestationalWeek !== undefined &&
      (!Number.isInteger(gestationalWeek) || gestationalWeek < 1 || gestationalWeek > 45)
    ) {
      show("Pregnancy week must be a whole number from 1 to 45", true);
      return;
    }
    setMessage("");
    setSaving(true);
    try {
      const response = await authenticatedFetch(
        `${API_ENDPOINTS.appointments}/${appointmentId}/visits`,
        {
          method: "POST",
          body: JSON.stringify({
            visitDate: toDateValue(visitDate),
            gestationalWeek,
            findings: findings.trim() || undefined,
            nextVisitDate: nextVisit ? toDateValue(nextVisit) : undefined,
          }),
        },
      );
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        show(data.error ?? "Unable to save the visit", true);
        return;
      }
      setWeek("");
      setFindings("");
      setNextVisit(null);
      show("Visit recorded", false);
      await onSaved();
    } catch {
      show("Unable to save the visit", true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <Text style={styles.title}>Record a visit</Text>
      <Text style={styles.label}>Visit date</Text>
      <DateField
        label="Visit date"
        value={visitDate}
        maximumDate={new Date()}
        onChange={setVisitDate}
      />
      <Text style={styles.label}>Pregnancy week (optional)</Text>
      <TextInput
        style={styles.input}
        accessibilityLabel="Pregnancy week"
        value={week}
        onChangeText={setWeek}
        keyboardType="number-pad"
      />
      <Text style={styles.label}>Findings (optional)</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        accessibilityLabel="Findings"
        value={findings}
        onChangeText={setFindings}
        multiline
      />
      {nextVisit ? (
        <>
          <Text style={styles.label}>Next visit date</Text>
          <DateField
            label="Next visit date"
            value={nextVisit}
            minimumDate={new Date()}
            onChange={setNextVisit}
          />
          <Pressable accessibilityRole="button" onPress={() => setNextVisit(null)}>
            <Text style={styles.link}>Remove next visit date</Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => setNextVisit(new Date(Date.now() + 28 * 24 * 60 * 60 * 1000))}
        >
          <Text style={styles.link}>Add next visit date</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={save}
        disabled={saving}
      >
        <Text style={styles.buttonText}>{saving ? "Saving..." : "Save visit"}</Text>
      </Pressable>
      {message ? (
        <Text style={[styles.message, failed && styles.error]}>{message}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#0d9488",
    borderRadius: 8,
    padding: 18,
    marginTop: 20,
  },
  title: { color: "#134e4a", fontSize: 19, fontWeight: "700", marginBottom: 14 },
  label: { color: "#134e4a", fontWeight: "700", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 13,
    marginBottom: 14,
    fontSize: 16,
  },
  multiline: { minHeight: 90, textAlignVertical: "top" },
  link: { color: "#0f766e", fontWeight: "700", paddingVertical: 12 },
  button: {
    backgroundColor: "#0d9488",
    borderRadius: 8,
    padding: 15,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  message: { color: "#0f766e", marginTop: 14 },
  error: { color: "#b91c1c" },
});
