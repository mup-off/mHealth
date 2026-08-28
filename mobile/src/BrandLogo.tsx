import { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { router, usePathname } from "expo-router";

export function BrandLogo() {
  const scale = useRef(new Animated.Value(1)).current;
  const pathname = usePathname();

  function animateLogo(value: number) {
    Animated.spring(scale, { toValue: value, useNativeDriver: true, speed: 20, bounciness: 8 }).start();
  }

  return <View style={styles.brandGroup}><Pressable accessibilityRole="link" accessibilityLabel="mHealth homepage" onPress={() => router.replace("/")} onPressIn={() => animateLogo(0.94)} onPressOut={() => animateLogo(1)} style={styles.brandMark}>
    <Animated.View style={[styles.logoIcon, { transform: [{ scale }] }]}><View style={styles.logoPulse} /><View style={styles.logoCrossHorizontal} /><View style={styles.logoCrossVertical} /></Animated.View>
    <Text style={styles.brandText}>mHealth</Text>
  </Pressable>{pathname === "/admin" && <Pressable accessibilityRole="link" onPress={() => router.push("/assignments")}><Text style={styles.assignmentLink}>Assign mothers</Text></Pressable>}</View>;
}

const styles = StyleSheet.create({
  brandGroup: { gap: 10 },
  brandMark: { flexDirection: "row", alignItems: "center" },
  logoIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#0d9488", marginRight: 8, alignItems: "center", justifyContent: "center" },
  logoPulse: { position: "absolute", width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: "#ccfbf1" },
  logoCrossHorizontal: { position: "absolute", width: 8, height: 2, borderRadius: 1, backgroundColor: "#fff" },
  logoCrossVertical: { position: "absolute", width: 2, height: 8, borderRadius: 1, backgroundColor: "#fff" },
  brandText: { color: "#0f766e", fontSize: 15, fontWeight: "800", letterSpacing: 0.8 },
  assignmentLink: { color: "#0d9488", fontSize: 12, fontWeight: "700" },
});
