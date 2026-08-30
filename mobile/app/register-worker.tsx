import { useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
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
import { pageContainer } from "../src/pageLayout";

export default function RegisterWorkerScreen() {
  const [workerName, setWorkerName] = useState("");
  const [workerPhone, setWorkerPhone] = useState("");
  const [workerUsername, setWorkerUsername] = useState("");
  const [workerPassword, setWorkerPassword] = useState("");
  const [workerMessage, setWorkerMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function createWorker() {
    setWorkerMessage("");
    setLoading(true);
    try {
      const response = await authenticatedFetch(API_ENDPOINTS.adminHealthWorkers, {
        method: "POST",
        body: JSON.stringify({
          fullName: workerName,
          phone: workerPhone,
          username: workerUsername || undefined,
          password: workerPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setWorkerMessage(data.error ?? "Unable to create health worker");
        return;
      }
      setWorkerMessage("Health worker account created");
      setWorkerName("");
      setWorkerPhone("");
      setWorkerUsername("");
      setWorkerPassword("");
    } catch (error) {
      setWorkerMessage(
        error instanceof Error ? error.message : "Unable to create health worker",
      );
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    await authStorage.clearToken();
    router.replace("/login");
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      <View style={styles.header}>
        <BrandLogo />
        <Pressable onPress={signOut}>
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Register health worker</Text>

        <TextInput
          style={styles.input}
          placeholder="Full name"
          value={workerName}
          onChangeText={setWorkerName}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone"
          value={workerPhone}
          onChangeText={setWorkerPhone}
        />
        <TextInput
          style={styles.input}
          placeholder="Username (optional)"
          value={workerUsername}
          onChangeText={setWorkerUsername}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password (8+ characters)"
          value={workerPassword}
          onChangeText={setWorkerPassword}
          secureTextEntry
        />

        <Pressable style={styles.button} onPress={createWorker} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create worker account</Text>
          )}
        </Pressable>

        {workerMessage && <Text style={styles.message}>{workerMessage}</Text>}

        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>Back to dashboard</Text>
        </Pressable>
      </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  signOut: { color: "#b45309", fontWeight: "700" },
  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 18,
  },
  title: {
    color: "#123b3a",
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 18,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbded9",
    padding: 13,
    fontSize: 15,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#0d9488",
    padding: 14,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  message: { color: "#0f766e", marginTop: 12 },
  link: {
    color: "#0f766e",
    fontWeight: "700",
    textAlign: "center",
    marginTop: 18,
  },
});
