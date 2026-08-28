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
import { BrandLogo } from "../src/BrandLogo";
import { pageContainer } from "../src/pageLayout";

type Worker = { id: string; fullName: string };
type Mother = {
  id: string;
  fullName: string;
  phone: string;
  healthWorkerId?: string;
  healthWorkerName?: string;
};

export default function AssignmentsScreen() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [mothers, setMothers] = useState<Mother[]>([]);
  const [selectedMother, setSelectedMother] = useState("");
  const [selectedWorker, setSelectedWorker] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    const response = await authenticatedFetch(
      API_ENDPOINTS.adminAssignmentOptions,
    );
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error ?? "Unable to load assignments");
    setWorkers(data.workers);
    setMothers(data.mothers);
  }
  useEffect(() => {
    load()
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);
  async function assign() {
    if (!selectedMother || !selectedWorker) {
      setMessage("Select a mother and health worker");
      return;
    }
    const response = await authenticatedFetch(
      `${API_ENDPOINTS.adminAssignments}/${selectedMother}`,
      {
        method: "PUT",
        body: JSON.stringify({ healthWorkerId: selectedWorker }),
      },
    );
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "Unable to assign mother");
      return;
    }
    setMessage("Mother assigned successfully");
    await load();
  }
  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      <BrandLogo />
      <Text style={styles.title}>Assign mothers</Text>
      <Text style={styles.subtitle}>
        Choose a health worker for each mother
      </Text>
      {loading ? (
        <ActivityIndicator color="#0d9488" />
      ) : (
        <>
          <Text style={styles.section}>Mothers</Text>
          {mothers.map((mother) => (
            <Pressable
              key={mother.id}
              style={[
                styles.option,
                selectedMother === mother.id && styles.selected,
              ]}
              onPress={() => setSelectedMother(mother.id)}
            >
              <Text style={styles.name}>{mother.fullName}</Text>
              <Text style={styles.meta}>
                {mother.phone} ·{" "}
                {mother.healthWorkerName
                  ? `Assigned to ${mother.healthWorkerName}`
                  : "Not assigned"}
              </Text>
            </Pressable>
          ))}
          <Text style={styles.section}>Health workers</Text>
          {workers.map((worker) => (
            <Pressable
              key={worker.id}
              style={[
                styles.option,
                selectedWorker === worker.id && styles.selected,
              ]}
              onPress={() => setSelectedWorker(worker.id)}
            >
              <Text style={styles.name}>{worker.fullName}</Text>
            </Pressable>
          ))}
          <Pressable style={styles.button} onPress={assign}>
            <Text style={styles.buttonText}>Assign selected mother</Text>
          </Pressable>
        </>
      )}
      {message && <Text style={styles.message}>{message}</Text>}
      <Pressable onPress={() => router.replace("/admin")}>
        <Text style={styles.link}>Back to admin dashboard</Text>
      </Pressable>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 42,
    paddingBottom: 48,
    backgroundColor: "#f7faf9",
  },
  title: { color: "#123b3a", fontSize: 30, fontWeight: "800", marginTop: 28 },
  subtitle: { color: "#64748b", marginTop: 5, marginBottom: 20 },
  section: {
    color: "#123b3a",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 10,
  },
  option: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 14,
    marginBottom: 8,
  },
  selected: { borderColor: "#0d9488", backgroundColor: "#ccfbf1" },
  name: { color: "#123b3a", fontWeight: "800" },
  meta: { color: "#64748b", marginTop: 4, fontSize: 13 },
  button: {
    backgroundColor: "#0d9488",
    padding: 15,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  message: { color: "#0f766e", marginTop: 14 },
  link: {
    color: "#0f766e",
    fontWeight: "700",
    textAlign: "center",
    marginTop: 24,
  },
});
