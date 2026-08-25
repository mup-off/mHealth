import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  ScrollView,
} from "react-native";
import { API_ENDPOINTS } from "../src/config/api";

type HealthResponse = {
  status: string;
  service: string;
  database: string;
  timestamp: string;
};

export default function HomeScreen() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API_ENDPOINTS.health)
      .then((res) => {
        if (!res.ok) throw new Error(`API returned ${res.status}`);
        return res.json();
      })
      .then(setHealth)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>mHealth</Text>
      <Text style={styles.subtitle}>
        Maternal Health Mobile Assistant for Rwanda
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Phase 0 — Setup</Text>
        <Text style={styles.cardText}>
          Pregnancy tracking, ANC reminders, health tips, emergency contacts,
          and Kinyarwanda support coming in later phases.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>API Status</Text>
        {loading && <ActivityIndicator color="#0d9488" />}
        {error && <Text style={styles.error}>Cannot reach API: {error}</Text>}
        {health && (
          <>
            <Text style={styles.status}>Service: {health.service}</Text>
            <Text style={styles.status}>Status: {health.status}</Text>
            <Text style={styles.status}>Database: {health.database}</Text>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#f0fdfa",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#0f766e",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#115e59",
    marginBottom: 24,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#99f6e4",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#134e4a",
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 22,
  },
  status: {
    fontSize: 14,
    color: "#334155",
    marginTop: 4,
  },
  error: {
    color: "#b91c1c",
    fontSize: 14,
  },
});
