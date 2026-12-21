import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { getSessionUser, homeRouteFor } from "../src/auth/session";
import { BrandLogo } from "../src/BrandLogo";

export default function SplashScreen() {
  useEffect(() => {
    getSessionUser().then((user) => {
      router.replace(user ? homeRouteFor(user.role) : "/login");
    });
  }, []);

  return (
    <View style={styles.container}>
      <BrandLogo />
      <Text style={styles.subtitle}>Maternal care, close at hand</Text>
      <ActivityIndicator color="#0d9488" size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f0fdfa",
  },
  subtitle: { marginTop: 8, marginBottom: 32, color: "#115e59", fontSize: 16 },
});
