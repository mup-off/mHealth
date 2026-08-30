import { useEffect, useState } from "react";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { CSSProperties } from "react";
import { authenticatedFetch } from "../src/api";
import { API_ENDPOINTS } from "../src/config/api";
import { Language, strings } from "../src/i18n";
import { pageContainer } from "../src/pageLayout";
import { BrandLogo } from "../src/BrandLogo";

function calculateDueDate(lastPeriod: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(lastPeriod);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return "";
  date.setMonth(date.getMonth() + 9);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateFromValue(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return value ? new Date(year, month - 1, day) : new Date();
}

function dateToValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function TrackerScreen() {
  const [language, setLanguage] = useState<Language>("en");
  const [lmp, setLmp] = useState("");
  const [due, setDue] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const text = strings(language);
  useEffect(() => {
    authenticatedFetch(API_ENDPOINTS.pregnancy)
      .then(async (r) => {
        const data = await r.json();
        if (data.pregnancy) {
          setLmp(data.pregnancy.lastMenstrualPeriod ?? "");
          setDue(data.pregnancy.expectedDueDate ?? "");
          setLocked(true);
        }
      })
      .finally(() => setLoading(false));
  }, []);
  function updateLastPeriod(value: string) {
    if (locked) return;
    setLmp(value);
    setDue(calculateDueDate(value));
  }
  function handleNativeDateChange(event: DateTimePickerEvent, date?: Date) {
    if (!locked && event.type === "set" && date) updateLastPeriod(dateToValue(date));
  }
  async function save() {
    setMessage("");
    const response = await authenticatedFetch(API_ENDPOINTS.pregnancy, {
      method: "PUT",
      body: JSON.stringify({
        lastMenstrualPeriod: lmp || undefined,
        expectedDueDate: due || undefined,
      }),
    });
    const data = await response.json();
    if (response.ok) setLocked(true);
    setMessage(response.ok ? text.saved : (data.error ?? text.retry));
  }
  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#0d9488" />
      </View>
    );
  return (
    <View style={[styles.container, pageContainer]}>
      <View style={styles.top}>
        <BrandLogo />
        <Pressable onPress={() => setLanguage(language === "en" ? "rw" : "en")}>
          <Text style={styles.language}>{language === "en" ? "RW" : "EN"}</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>{text.trackerTitle}</Text>
      <Text style={styles.hint}>Format: YYYY-MM-DD</Text>
      <Text style={styles.label}>{text.lastPeriod}</Text>
      {Platform.OS === "web" ? (
        <input
          type="date"
          aria-label={text.lastPeriod}
          value={lmp}
          onChange={(event) => updateLastPeriod(event.currentTarget.value)}
          disabled={locked}
          style={webInputStyle}
        />
      ) : (
        <DateTimePicker
          value={dateFromValue(lmp)}
          mode="date"
          maximumDate={new Date()}
          onChange={handleNativeDateChange}
          disabled={locked}
        />
      )}
      <Text style={styles.selectedDate}>{lmp || "YYYY-MM-DD"}</Text>
      <Text style={styles.label}>{text.dueDate}</Text>
      <TextInput
        style={[styles.input, styles.readOnly]}
        placeholder={text.dueDate}
        value={due}
        editable={false}
      />
      <Pressable style={[styles.button, locked && styles.disabledButton]} onPress={save} disabled={locked}>
        <Text style={styles.buttonText}>{locked ? "Dates saved" : text.save}</Text>
      </Pressable>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}
const webInputStyle: CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  backgroundColor: "#fff",
  border: "1px solid #99f6e4",
  borderRadius: 8,
  padding: 15,
  marginBottom: 12,
  fontSize: 16,
};
const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#f0fdfa" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
  },
  language: {
    color: "#0f766e",
    fontWeight: "700",
    padding: 10,
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
  },
  title: { color: "#134e4a", fontSize: 30, fontWeight: "700", marginTop: 30 },
  hint: { color: "#64748b", marginTop: 8, marginBottom: 20 },
  label: { color: "#134e4a", fontSize: 15, fontWeight: "700", marginBottom: 8 },
  selectedDate: {
    color: "#0f766e",
    fontSize: 15,
    fontWeight: "600",
    marginTop: -4,
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  readOnly: { backgroundColor: "#e6fffb", color: "#134e4a" },
  button: {
    backgroundColor: "#0d9488",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  disabledButton: { backgroundColor: "#94a3b8" },
  buttonText: { color: "#fff", fontWeight: "700" },
  message: { color: "#0f766e", marginTop: 16 },
});
