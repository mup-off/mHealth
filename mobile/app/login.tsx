import { useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { API_ENDPOINTS } from "../src/config/api";
import { authStorage } from "../src/auth/storage";

export default function LoginScreen() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function login() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_ENDPOINTS.login, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to sign in");
      await authStorage.setToken(data.token);
      router.replace("/profile");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in"); }
    finally { setLoading(false); }
  }

  return <View style={styles.container}>
    <Text style={styles.title}>Welcome back</Text><Text style={styles.subtitle}>Sign in to your mHealth account</Text>
    <TextInput style={styles.input} placeholder="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
    <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
    {error && <Text style={styles.error}>{error}</Text>}
    <Pressable style={styles.button} onPress={login} disabled={loading}>{loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}</Pressable>
    <Pressable onPress={() => router.push("/register")}><Text style={styles.link}>Create an account</Text></Pressable>
  </View>;
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#f0fdfa" }, title: { fontSize: 32, fontWeight: "700", color: "#134e4a" }, subtitle: { color: "#475569", marginTop: 8, marginBottom: 28 }, input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#99f6e4", borderRadius: 8, padding: 14, marginBottom: 12, fontSize: 16 }, button: { backgroundColor: "#0d9488", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 8 }, buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" }, link: { textAlign: "center", color: "#0f766e", marginTop: 20, fontWeight: "600" }, error: { color: "#b91c1c", marginBottom: 8 } });