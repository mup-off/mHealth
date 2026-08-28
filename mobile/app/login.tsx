import { useRef, useState } from "react";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { API_ENDPOINTS } from "../src/config/api";
import { authStorage } from "../src/auth/storage";
import { BrandLogo } from "../src/BrandLogo";

export default function LoginScreen() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const backgroundScale = useRef(new Animated.Value(1)).current;

  function interactWithBackground() {
    Animated.sequence([
      Animated.spring(backgroundScale, {
        toValue: 1.06,
        useNativeDriver: true,
        speed: 16,
        bounciness: 5,
      }),
      Animated.spring(backgroundScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 12,
        bounciness: 7,
      }),
    ]).start();
  }

  async function login() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_ENDPOINTS.login, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to sign in");
      await authStorage.setToken(data.token);
      router.replace(
        data.user?.role === "admin"
          ? "/admin"
          : data.user?.role === "health_worker"
            ? "/worker"
            : "/home",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.imageOverlay} />
      <Pressable
        accessibilityLabel="Maternal care background"
        onPress={interactWithBackground}
        style={StyleSheet.absoluteFill}
      >
        <Animated.Image
          source={{
            uri: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1800&q=85",
          }}
          accessibilityLabel="Pregnant woman preparing for motherhood"
          resizeMode="cover"
          style={[
            styles.backgroundImage,
            { transform: [{ scale: backgroundScale }] },
          ]}
        />
      </Pressable>
      <View style={styles.form}>
        <View style={styles.brandRow}>
          <BrandLogo />
          <Text style={styles.brandDot}> • MATERNAL CARE</Text>
        </View>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your mHealth account</Text>
        <TextInput
          style={styles.input}
          placeholder="Phone number or username"
          placeholderTextColor="#64748b"
          value={phone}
          onChangeText={setPhone}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#64748b"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error && <Text style={styles.error}>{error}</Text>}
        <Pressable style={styles.button} onPress={login} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign in</Text>
          )}
        </Pressable>
        <Pressable onPress={() => router.push("/register")}>
          <Text style={styles.link}>Create an account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#123b3a",
    overflow: "hidden",
  },
  backgroundImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(8, 42, 42, 0.58)",
  },
  form: {
    margin: 24,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 26,
    borderRadius: 14,
    backgroundColor: "rgba(248, 255, 253, 0.94)",
    shadowColor: "#062c2b",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginBottom: 26,
  },
  brandDot: {
    color: "#64748b",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  title: { fontSize: 32, fontWeight: "700", color: "#134e4a" },
  subtitle: { color: "#475569", marginTop: 8, marginBottom: 28 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#0d9488",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  link: {
    textAlign: "center",
    color: "#0f766e",
    marginTop: 20,
    fontWeight: "600",
  },
  error: { color: "#b91c1c", marginBottom: 8 },
});
