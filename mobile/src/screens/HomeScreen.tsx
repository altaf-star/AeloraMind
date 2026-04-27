import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Disclaimer } from "../components/Disclaimer";
import { useAuth } from "../context/AuthContext";
import { theme, spacing, radius } from "../theme/colors";
import { getInsights, MoodInsights } from "../api/mood.api";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList>;

const Quick: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}> = ({ icon, label, onPress }) => (
  <Card onPress={onPress} style={styles.quick}>
    <Ionicons name={icon} size={26} color={theme.accent} />
    <Text style={styles.quickLabel}>{label}</Text>
  </Card>
);

export const HomeScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { user } = useAuth();
  const [insights, setInsights] = useState<MoodInsights | null>(null);

  useFocusEffect(
    useCallback(() => {
      getInsights().then(setInsights).catch(() => undefined);
    }, []),
  );

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 5) return "Hello, night owl";
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <Screen gradient scroll>
      <View style={styles.header}>
        <Text style={styles.hello}>{greeting}{user?.displayName ? `, ${user.displayName}` : ""}</Text>
        <Text style={styles.sub}>How are you showing up today?</Text>
      </View>

      <Card onPress={() => nav.navigate("Checkin")} style={styles.heroCard}>
        <View style={styles.heroLeft}>
          <Text style={styles.heroTitle}>Check in with Aelora</Text>
          <Text style={styles.heroSub}>A few questions, tailored to how you feel.</Text>
        </View>
        <Ionicons name="sparkles" size={36} color={theme.white} />
      </Card>

      <View style={styles.quickRow}>
        <Quick icon="happy-outline" label="Log mood" onPress={() => nav.getParent()?.navigate("Tabs", { screen: "Mood" })} />
        <Quick icon="book-outline" label="Journal" onPress={() => nav.navigate("JournalEditor")} />
      </View>
      <View style={styles.quickRow}>
        <Quick icon="leaf-outline" label="Self-help" onPress={() => nav.navigate("SelfHelp")} />
        <Quick icon="cloud-outline" label="Breathe" onPress={() => nav.navigate("Breathing")} />
      </View>

      {insights && insights.weeklyAverage !== null ? (
        <Card>
          <Text style={styles.cardTitle}>This week</Text>
          <Text style={styles.bigNumber}>
            {insights.weeklyAverage?.toFixed(1)}{" "}
            <Text style={styles.bigUnit}>/ 5</Text>
          </Text>
          <Text style={styles.muted}>
            {insights.trend === "improving"
              ? "Your mood is trending up — keep going."
              : insights.trend === "declining"
                ? "It's been a heavier stretch. Be gentle with yourself."
                : "Steady week. Small wins still count."}
          </Text>
          <Text style={styles.streak}>🔥 {insights.streak}-day streak</Text>
        </Card>
      ) : (
        <Card>
          <Text style={styles.cardTitle}>No mood logs yet</Text>
          <Text style={styles.muted}>
            One tap a day is enough to start spotting patterns.
          </Text>
        </Card>
      )}

      <Card onPress={() => nav.navigate("Settings")}>
        <Text style={styles.cardTitle}>Settings & privacy</Text>
        <Text style={styles.muted}>Trusted contact, data, sign out.</Text>
      </Card>

      <Disclaimer />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { marginBottom: spacing.md },
  hello: { color: theme.text, fontSize: 26, fontWeight: "600" },
  sub: { color: theme.textMuted, marginTop: 4 },
  heroCard: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
    borderRadius: radius.xl,
  },
  heroLeft: { flex: 1 },
  heroTitle: { color: theme.white, fontSize: 22, fontWeight: "700" },
  heroSub: { color: "rgba(255,255,255,0.85)", marginTop: 4 },
  quickRow: { flexDirection: "row", gap: spacing.sm, marginBottom: 0 },
  quick: { flex: 1, alignItems: "flex-start", marginRight: spacing.sm, marginBottom: spacing.md },
  quickLabel: { color: theme.text, fontWeight: "600", marginTop: spacing.sm },
  cardTitle: { color: theme.text, fontSize: 17, fontWeight: "600" },
  muted: { color: theme.textMuted, marginTop: 4 },
  bigNumber: { color: theme.accent, fontSize: 38, fontWeight: "700", marginTop: 8 },
  bigUnit: { color: theme.textMuted, fontSize: 18, fontWeight: "400" },
  streak: { color: theme.warning, marginTop: 8, fontWeight: "600" },
});
