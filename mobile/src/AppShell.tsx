import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { router, usePathname } from "expo-router";
import { authStorage } from "./auth/storage";
import { BrandLogo } from "./BrandLogo";

type Role = "mother" | "health_worker" | "admin";
type MenuItem = { label: string; path: "/home" | "/tracker" | "/tips" | "/appointments" | "/profile" | "/recent-activity" | "/worker" | "/appointment" | "/assignments" | "/admin" | "/register-worker" };

const menus: Record<Role, MenuItem[]> = {
  mother: [
    { label: "Dashboard", path: "/home" },
    { label: "Pregnancy tracker", path: "/tracker" },
    { label: "Health tips", path: "/tips" },
    { label: "My appointments", path: "/appointments" },
    { label: "My profile", path: "/profile" },
  ],
  health_worker: [
    { label: "Assigned mothers", path: "/worker" },
    { label: "Appointments", path: "/appointments" },
    { label: "Health tips", path: "/tips" },
    { label: "My profile", path: "/profile" },
  ],
  admin: [
    { label: "Dashboard", path: "/admin" },
    { label: "Mother assignments", path: "/assignments" },
    { label: "Appointments", path: "/appointments" },
    { label: "Register worker", path: "/register-worker" },
    { label: "Recent activity", path: "/recent-activity" },
  ],
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [username, setUsername] = useState("");
  const compact = width < 720;

  useEffect(() => {
    authStorage.getToken().then((token) => {
      if (!token) return;
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const tokenRole = payload.user?.role;
        if (tokenRole in menus) setRole(tokenRole as Role);
        setUsername(payload.user?.username ?? payload.user?.fullName ?? "");
      } catch {
        setRole(null);
        setUsername("");
      }
    });
  }, []);

  async function signOut() {
    await authStorage.clearToken();
    router.replace("/login");
  }

  const roleLabel = role === "health_worker" ? "Health worker" : role === "admin" ? "Administrator" : "Mother";

  const menu = (
    <View style={[styles.sidebar, compact && styles.sidebarCompact]}>
      <View style={[styles.logo, compact && styles.logoCompact]}><BrandLogo /></View>
      <View style={[styles.roleBlock, compact && styles.roleBlockCompact]}>
        <Text style={styles.roleEyebrow}>SIGNED IN AS</Text>
        <Text style={styles.roleLabel}>{roleLabel}</Text>
        {username ? <Text style={styles.usernameLabel}>{username}</Text> : null}
      </View>
      <View style={[styles.navigation, compact && styles.navigationCompact]}>
        {(menus[role ?? "mother"]).map((item) => (
          <Pressable
            key={item.path}
            accessibilityRole="button"
            accessibilityState={{ selected: pathname === item.path }}
            onPress={() => { router.push(item.path); setMenuOpen(false); }}
            style={[styles.navButton, pathname === item.path && styles.navButtonActive]}
          >
            <Text style={[styles.navText, pathname === item.path && styles.navTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={signOut} style={styles.signOutButton}>
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </View>
  );

  if (compact) {
    return (
      <View style={styles.mobileRoot}>
        <View style={styles.mobileBar}>
          <BrandLogo />
          <Pressable accessibilityRole="button" accessibilityLabel="Open navigation" onPress={() => setMenuOpen(!menuOpen)} style={styles.menuButton}>
            <Text style={styles.menuIcon}>{menuOpen ? "×" : "☰"}</Text>
          </Pressable>
        </View>
        {menuOpen && <View style={styles.mobileMenu}>{menu}</View>}
        <View style={styles.mobileContent}>{children}</View>
      </View>
    );
  }

  return <View style={styles.root}>{menu}<View style={styles.content}>{children}</View></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row", backgroundColor: "#f7faf9" },
  content: { flex: 1, overflow: "hidden", backgroundColor: "#f7faf9" },
  sidebar: { width: 316, backgroundColor: "#fff", borderRightWidth: 1, borderRightColor: "#d7e8e4", padding: 16, paddingTop: 30, paddingBottom: 22 },
  logo: { height: 92, justifyContent: "flex-start", alignItems: "flex-start", paddingLeft: 4 },
  logoCompact: { display: "none" },
  roleBlock: { borderLeftWidth: 3, borderLeftColor: "#0d9488", paddingLeft: 10, marginBottom: 22 },
  roleBlockCompact: { display: "none" },
  roleEyebrow: { color: "#94a3b8", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  roleLabel: { color: "#123b3a", fontSize: 14, fontWeight: "700", marginTop: 4 },
  usernameLabel: { color: "#64748b", fontSize: 12, marginTop: 2 },
  navigation: { gap: 8, flex: 1 },
  navButton: { minHeight: 46, backgroundColor: "#f7faf9", borderWidth: 1, borderColor: "#d7e8e4", alignItems: "flex-start", justifyContent: "center", paddingHorizontal: 16 },
  navButtonActive: { backgroundColor: "#0d9488", borderColor: "#0d9488" },
  navText: { color: "#35605d", fontSize: 13, fontWeight: "700", textAlign: "left", fontFamily: "Avenir Next" },
  navTextActive: { color: "#fff", fontWeight: "800" },
  signOutButton: { width: "100%", minHeight: 42, backgroundColor: "#fff", borderWidth: 1, borderColor: "#e2b8a7", alignItems: "center", justifyContent: "center", marginTop: 24 },
  signOutText: { color: "#a6533b", fontSize: 13, fontWeight: "700", fontFamily: "Avenir Next" },
  mobileRoot: { flex: 1, backgroundColor: "#f7faf9" },
  mobileBar: { minHeight: 64, backgroundColor: "#fff", paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#d7e8e4" },
  menuButton: { padding: 8 },
  menuIcon: { color: "#0f766e", fontSize: 24, lineHeight: 26 },
  mobileMenu: { position: "absolute", zIndex: 2, top: 64, left: 0, right: 0, backgroundColor: "#fff", padding: 12, borderBottomWidth: 1, borderBottomColor: "#d7e8e4" },
  sidebarCompact: { width: "100%", paddingTop: 12, paddingBottom: 12 },
  navigationCompact: { flex: 0 },
  mobileContent: { flex: 1 },
});