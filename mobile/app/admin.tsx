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
type Range = "week" | "month" | "halfYear";
type ActivityPeriod = {
  range: Range;
  label: string;
  totalMembers: number;
  totalTracking: number;
  totalActive: number;
  newMembers: number;
  newTracking: number;
  newActive: number;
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
  const [activity, setActivity] = useState<ActivityPeriod[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<Range>("week");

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
        setActivity(data.activity);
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

  const periods = activity.filter((period) => period.range === range);
  // Scale bars to the largest value shown; the minimum of 1 avoids dividing by zero.
  const maxTotal = Math.max(
    1,
    ...periods.flatMap((p) => [p.totalMembers, p.totalTracking, p.totalActive]),
  );
  const maxNew = Math.max(
    1,
    ...periods.map((p) => p.newMembers + p.newTracking + p.newActive),
  );

  const legendItems = [
    { label: "Members", color: "#0d9488" },
    { label: "Tracking", color: "#8b5cf6" },
    { label: "Active pregnancies", color: "#f59e0b" },
  ];

  return (
    <ScrollView contentContainerStyle={[styles.container, pageContainer]}>
      <View style={styles.actionStack}>
        <Pressable
          style={[styles.assignmentLink, styles.actionCard]}
          onPress={() => router.push("/assignments")}
        >
          <Text style={styles.assignmentLinkText}>
            Assign mothers to health workers
          </Text>
          <Text style={styles.assignmentLinkSubtext}>
            Match mothers with the right health worker for follow-up care.
          </Text>
        </Pressable>
        <Pressable
          style={[styles.workerCard, styles.actionCard]}
          onPress={() => router.push("/register-worker")}
        >
          <Text style={styles.sectionTitle}>Register health worker</Text>
          <Text style={styles.workerCardText}>
            Create a new health worker account and assign them to mothers.
          </Text>
        </Pressable>
      </View>
      <View style={styles.overviewHeader}>
        <Text style={styles.title}>Activity overview</Text>
        <Text style={styles.subtitle}>A live view of every member account</Text>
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

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Running totals</Text>
              <View style={styles.legendRow}>
                {legendItems.map((item) => (
                  <View style={styles.legendItem} key={item.label}>
                    <View
                      style={[styles.legendDot, { backgroundColor: item.color }]}
                    />
                    <Text style={styles.legendText}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.rangeRow}>
              {(["week", "month", "halfYear"] as const).map((item) => (
                <Pressable
                  key={item}
                  style={[
                    styles.rangeButton,
                    range === item && styles.rangeButtonActive,
                  ]}
                  onPress={() => setRange(item)}
                >
                  <Text
                    style={[
                      styles.rangeButtonText,
                      range === item && styles.rangeButtonTextActive,
                    ]}
                  >
                    {item === "week" ? "7 days" : item === "month" ? "4 weeks" : "6 months"}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.lineChartWrap}>
              {periods.map((period) => (
                <View key={period.label} style={styles.lineChartRow}>
                  <Text style={styles.chartLabel}>{period.label}</Text>
                  <View style={styles.trendBars}>
                    {[period.totalMembers, period.totalTracking, period.totalActive].map(
                      (value, index) => (
                        <View key={legendItems[index].label} style={styles.trendColumn}>
                          <Text style={styles.barValue}>{value}</Text>
                          <View
                            style={[
                              styles.trendBar,
                              {
                                backgroundColor: legendItems[index].color,
                                height: (value / maxTotal) * 80,
                              },
                            ]}
                          />
                        </View>
                      ),
                    )}
                  </View>
                </View>
              ))}
            </View>

            <Text style={styles.chartSubtitle}>New in each period</Text>
            <View style={styles.barChartWrap}>
              {periods.map((period) => (
                <View key={period.label} style={styles.barColumn}>
                  <Text style={styles.barValue}>
                    {period.newMembers}/{period.newTracking}/{period.newActive}
                  </Text>
                  <View style={styles.barStack}>
                    {[period.newMembers, period.newTracking, period.newActive].map(
                      (value, index) => (
                        <View
                          key={legendItems[index].label}
                          style={[
                            styles.barSegment,
                            {
                              height: (value / maxNew) * 120,
                              backgroundColor: legendItems[index].color,
                            },
                          ]}
                        />
                      ),
                    )}
                  </View>
                  <Text style={styles.barLabel}>{period.label}</Text>
                </View>
              ))}
            </View>
          </View>

          <Pressable
            style={styles.recentActivityButton}
            onPress={() => router.push("/recent-activity")}
          >
            <Text style={styles.recentActivityButtonText}>Recent member activity</Text>
          </Pressable>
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
  actionStack: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  overviewHeader: {
    marginBottom: 18,
  },
  actionCard: {
    flex: 1,
    minWidth: 0,
  },
  assignmentLink: {
    backgroundColor: "#ccfbf1",
    borderWidth: 1,
    borderColor: "#99f6e4",
    padding: 18,
    minHeight: 150,
    justifyContent: "center",
  },
  assignmentLinkText: {
    color: "#123b3a",
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 28,
  },
  assignmentLinkSubtext: {
    color: "#475569",
    marginTop: 8,
    lineHeight: 22,
    fontSize: 16,
  },
  workerCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 18,
    minHeight: 150,
    justifyContent: "center",
  },
  workerCardText: {
    color: "#475569",
    marginTop: 8,
    lineHeight: 22,
    fontSize: 16,
  },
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
  chartCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e8e4",
    padding: 16,
    marginBottom: 24,
  },
  chartHeader: {
    marginBottom: 16,
  },
  chartTitle: {
    color: "#123b3a",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: "#64748b",
    fontSize: 12,
  },
  rangeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  rangeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#d7e8e4",
    backgroundColor: "#fff",
  },
  rangeButtonActive: {
    backgroundColor: "#0d9488",
    borderColor: "#0d9488",
  },
  rangeButtonText: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
  },
  rangeButtonTextActive: {
    color: "#fff",
  },
  lineChartWrap: {
    marginBottom: 16,
    gap: 8,
  },
  lineChartRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chartLabel: {
    color: "#64748b",
    fontSize: 11,
    width: 44,
  },
  trendBars: {
    flexDirection: "row",
    gap: 4,
    alignItems: "flex-end",
    height: 100,
    flex: 1,
  },
  trendColumn: { flex: 1 },
  barValue: { color: "#475569", fontSize: 11, textAlign: "center" },
  trendBar: {
    borderRadius: 2,
  },
  chartSubtitle: {
    color: "#123b3a",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  barChartWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  barStack: {
    width: "100%",
    height: 120,
    flexDirection: "column",
    justifyContent: "flex-end",
    borderRadius: 2,
    overflow: "hidden",
  },
  barSegment: {
    width: "100%",
  },
  barLabel: {
    color: "#64748b",
    fontSize: 11,
    fontWeight: "600",
  },
  sectionTitle: {
    color: "#123b3a",
    fontSize: 19,
    fontWeight: "800",
  },
  recentActivityButton: {
    backgroundColor: "#0d9488",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  recentActivityButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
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
