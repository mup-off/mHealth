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

export default function RecentActivityScreen() {
  const [users, setUsers] = useState<UserActivity[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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
        setUsers(data.users);
      })
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load activity",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const date = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const filteredUsers = users.filter((user) =>
    `${user.fullName} ${user.phone}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>

      <Text style={styles.title}>Recent member activities</Text>

      <TextInput
        style={styles.search}
        placeholder="Search members"
        placeholderTextColor="#64748b"
        value={query}
        onChangeText={setQuery}
      />

      {error && <Text style={styles.error}>{error}</Text>}
      {loading && !error ? (
        <ActivityIndicator color="#0d9488" style={styles.loader} />
      ) : (
        <>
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
    marginBottom: 20,
  },
  signOut: { color: "#b45309", fontWeight: "700", paddingTop: 8 },
  back: { color: "#0f766e", fontWeight: "700", marginBottom: 18 },
  title: {
    color: "#123b3a",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 18,
  },
  loader: { marginTop: 18 },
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
  search: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbded9",
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  empty: { color: "#64748b", textAlign: "center", padding: 24 },
  error: { color: "#b91c1c", marginBottom: 16 },
});
