import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { API_ENDPOINTS } from "../src/config/api";
import { Language, strings } from "../src/i18n";
import { BrandLogo } from "../src/BrandLogo";
import { pageContainer } from "../src/pageLayout";

type Tip = {
  id: string;
  weekNumber: number;
  category: keyof ReturnType<typeof strings>;
  title: string;
  content: string;
};
const categories = [
  "nutrition",
  "wellbeing",
  "appointments",
  "warning_signs",
] as const;

export default function TipsScreen() {
  const params = useLocalSearchParams<{ week?: string }>();
  const [language, setLanguage] = useState<Language>("en");
  const [category, setCategory] = useState<string>("");
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const text = strings(language);

  useEffect(() => {
    setLoading(true);
    setError(false);
    const query = new URLSearchParams({
      language,
      ...(params.week ? { week: params.week } : {}),
      ...(category ? { category } : {}),
    });
    fetch(`${API_ENDPOINTS.tips}?${query}`)
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setTips((await response.json()).tips);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [language, category, params.week]);

  return (
    <View style={[styles.container, pageContainer]}>
      <View style={styles.top}>
        <BrandLogo />
        <Pressable onPress={() => setLanguage(language === "en" ? "rw" : "en")}>
          <Text style={styles.language}>{language === "en" ? "RW" : "EN"}</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>{text.tipsTitle}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <Pressable
          style={[styles.filter, !category && styles.selected]}
          onPress={() => setCategory("")}
        >
          <Text>{text.allCategories}</Text>
        </Pressable>
        {categories.map((item) => (
          <Pressable
            key={item}
            style={[styles.filter, category === item && styles.selected]}
            onPress={() => setCategory(item)}
          >
            <Text>{text[item]}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {loading ? (
        <ActivityIndicator color="#0d9488" />
      ) : error ? (
        <Text style={styles.error}>{text.retry}</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {tips.map((tip) => (
            <View key={tip.id} style={styles.tip}>
              <Text style={styles.category}>{text[tip.category]}</Text>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.content}>{tip.content}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#f0fdfa" },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
  },
  language: {
    color: "#0f766e",
    fontWeight: "700",
    padding: 10,
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
  },
  title: {
    color: "#134e4a",
    fontSize: 30,
    fontWeight: "700",
    marginTop: 25,
    marginBottom: 16,
  },
  filters: { gap: 8, height: 36, paddingBottom: 4, alignItems: "flex-start" },
  filter: {
    height: 32,
    minWidth: 0,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 0,
    backgroundColor: "#fff",
  },
  selected: { backgroundColor: "#99f6e4" },
  list: { gap: 12, paddingBottom: 24 },
  tip: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#99f6e4",
    borderRadius: 8,
    padding: 16,
  },
  category: {
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  tipTitle: { color: "#134e4a", fontSize: 18, fontWeight: "700", marginTop: 6 },
  content: { color: "#475569", lineHeight: 21, marginTop: 8 },
  error: { color: "#b91c1c" },
});
