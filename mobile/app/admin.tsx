import { useEffect, useState } from "react";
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

type UserActivity = {
  id: string;
  fullName: string;
  phone: string;
  preferredLanguage: string;
  lastActivityAt: string;
  pregnancyCount: number;
  hasActivePregnancy: boolean;
};
type Stats = {
  totalUsers: number;
  usersTracking: number;
  activePregnancies: number;
  newUsersThisWeek: number;
};

export default function AdminScreen() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserActivity[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [workerName, setWorkerName] = useState("");
  const [workerPhone, setWorkerPhone] = useState("");
  const [workerUsername, setWorkerUsername] = useState("");
  const [workerPassword, setWorkerPassword] = useState("");
  const [workerMessage, setWorkerMessage] = useState("");

  useEffect(() => {
    authenticatedFetch(API_ENDPOINTS.adminOverview)
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          await authStorage.clearToken();
          router.replace("/login");
          return;
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setStats(data.stats);
        setUsers(data.users);
      })
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load activity",
        ),
      );
  }, []);

  const filteredUsers = users.filter((user) =>
    `${user.fullName} ${user.phone}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const date = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  async function createWorker() {
    setWorkerMessage("");
    const response = await authenticatedFetch(
      API_ENDPOINTS.adminHealthWorkers,
      {
        method: "POST",
        body: JSON.stringify({
          fullName: workerName,
          phone: workerPhone,
          username: workerUsername || undefined,
          password: workerPassword,
        }),
      },
    );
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
  }

  async function signOut() {
    await authStorage.clearToken();
    router.replace("/login");
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      <View style={styles.header}>
        <View>
          <BrandLogo />
          <Text style={styles.title}>Activity overview</Text>
          <Text style={styles.subtitle}>
            A live view of every member account
          </Text>
        </View>
        <Pressable onPress={signOut}>
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>
      <Pressable
        style={styles.assignmentLink}
        onPress={() => router.push("/assignments")}
      >
        <Text style={styles.assignmentLinkText}>
          Assign mothers to health workers
        </Text>
      </Pressable>
      <View style={styles.workerForm}>
        <Text style={styles.sectionTitle}>Register health worker</Text>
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
        <Pressable style={styles.workerButton} onPress={createWorker}>
          <Text style={styles.workerButtonText}>Create worker account</Text>
        </Pressable>
        {workerMessage && (
          <Text style={styles.workerMessage}>{workerMessage}</Text>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      {!stats && !error ? (
        <ActivityIndicator color="#0d9488" />
      ) : (
        <>
          <View style={styles.stats}>
            {[
              [stats?.totalUsers ?? 0, "Members"],
              [stats?.usersTracking ?? 0, "Tracking"],
              [stats?.activePregnancies ?? 0, "Active pregnancies"],
              [stats?.newUsersThisWeek ?? 0, "New this week"],
            ].map(([value, label]) => (
              <View style={styles.stat} key={label}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
          <TextInput
            style={styles.search}
            placeholder="Search members"
            placeholderTextColor="#64748b"
            value={query}
            onChangeText={setQuery}
          />
          <Text style={styles.sectionTitle}>Recent member activity</Text>
          {filteredUsers.map((user) => (
            <View style={styles.userRow} key={user.id}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.fullName.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.fullName}</Text>
                <Text style={styles.userMeta}>
                  {user.phone} • {user.preferredLanguage.toUpperCase()}
                </Text>
                <Text style={styles.userActivity}>
                  {user.hasActivePregnancy
                    ? "Active pregnancy tracking"
                    : "Account activity"}{" "}
                  • {date(user.lastActivityAt)}
                </Text>
              </View>
              <Text style={styles.count}>{user.pregnancyCount}</Text>
            </View>
          ))}
          {filteredUsers.length === 0 && (
            <Text style={styles.empty}>No members match your search.</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 48,
    paddingBottom: 48,
    backgroundColor: "#f7faf9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  title: { color: "#123b3a", fontSize: 30, fontWeight: "800", marginTop: 10 },
  subtitle: { color: "#64748b", marginTop: 5 },
  signOut: { color: "#b45309", fontWeight: "700", paddingTop: 8 },
  assignmentLink: {
    backgroundColor: "#ccfbf1",
    borderWidth: 1,
    borderColor: "#99f6e4",
    padding: 14,
    marginBottom: 24,
  },
  assignmentLinkText: { color: "#0f766e", fontWeight: "700" },
  workerForm: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 18,
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbded9",
    padding: 13,
    fontSize: 15,
    marginBottom: 10,
  },
  workerButton: {
    backgroundColor: "#0d9488",
    padding: 14,
    alignItems: "center",
  },
  workerButtonText: { color: "#fff", fontWeight: "700" },
  workerMessage: { color: "#0f766e", marginTop: 12 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 },
  stat: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 16,
    width: "48%",
    minHeight: 94,
  },
  statValue: { color: "#0f766e", fontSize: 26, fontWeight: "800" },
  statLabel: { color: "#64748b", marginTop: 5, fontSize: 12 },
  search: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbded9",
    padding: 14,
    fontSize: 16,
    marginBottom: 28,
  },
  sectionTitle: {
    color: "#123b3a",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 12,
  },
  userRow: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e3eeeb",
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#d9f2ed",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: { color: "#0f766e", fontWeight: "800", fontSize: 17 },
  userInfo: { flex: 1 },
  userName: { color: "#123b3a", fontWeight: "800", fontSize: 16 },
  userMeta: { color: "#64748b", marginTop: 3, fontSize: 12 },
  userActivity: { color: "#0f766e", marginTop: 5, fontSize: 12 },
  count: { color: "#64748b", fontWeight: "700", paddingLeft: 8 },
  empty: { color: "#64748b", textAlign: "center", padding: 24 },
  error: { color: "#b91c1c", marginBottom: 16 },
});
