import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { theme, spacing, radius } from "../theme/colors";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList>;

interface Tool {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  steps?: string[];
}

const COPING_TOOLS: Tool[] = [
  {
    icon: "leaf-outline",
    title: "5-4-3-2-1 Grounding",
    body: "When anxiety spikes, your senses can pull you back into the present.",
    steps: [
      "Name 5 things you can see",
      "4 things you can touch",
      "3 things you can hear",
      "2 things you can smell",
      "1 thing you can taste",
    ],
  },
  {
    icon: "swap-horizontal-outline",
    title: "Thought Reframing (CBT)",
    body: "Catch a hot thought and gently test it.",
    steps: [
      "Name the thought (e.g. 'I'll fail this').",
      "Rate how strongly you believe it (0–100).",
      "Look for evidence for and against it.",
      "Write a more balanced version.",
      "Re-rate the original belief.",
    ],
  },
  {
    icon: "happy-outline",
    title: "Behavioural Activation",
    body: "When motivation is gone, action comes first — feeling follows.",
    steps: [
      "Pick one tiny activity you used to enjoy.",
      "Shrink it to 10 minutes.",
      "Do it before deciding if you 'feel like it'.",
      "Note your mood before and after.",
    ],
  },
  {
    icon: "moon-outline",
    title: "Sleep Wind-Down",
    body: "A bedtime ritual that lowers the body's arousal system.",
    steps: [
      "Dim lights 1 hour before bed.",
      "No screens in bed (or use night-shift only).",
      "Try 4-7-8 breathing for 4 cycles.",
      "Write tomorrow's first task to clear the mental queue.",
    ],
  },
];

export const SelfHelpScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  return (
    <Screen gradient scroll>
      <View style={styles.headerRow}>
        <Pressable onPress={() => nav.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Text style={styles.title}>Self-help toolkit</Text>
        <View style={{ width: 26 }} />
      </View>

      <Card onPress={() => nav.navigate("Breathing")} style={styles.heroCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>Breathing exercise</Text>
          <Text style={styles.heroSub}>4-7-8 with a guided animation.</Text>
        </View>
        <Ionicons name="cloud-outline" size={36} color={theme.white} />
      </Card>

      {COPING_TOOLS.map((t) => (
        <Card key={t.title}>
          <View style={styles.toolHeader}>
            <Ionicons name={t.icon} size={22} color={theme.accent} />
            <Text style={styles.toolTitle}>{t.title}</Text>
          </View>
          <Text style={styles.toolBody}>{t.body}</Text>
          {t.steps?.map((s, i) => (
            <Text key={i} style={styles.step}>
              <Text style={styles.stepNum}>{i + 1}.</Text> {s}
            </Text>
          ))}
        </Card>
      ))}
    </Screen>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  title: { color: theme.text, fontSize: 20, fontWeight: "600" },
  heroCard: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.xl,
  },
  heroTitle: { color: theme.white, fontSize: 18, fontWeight: "700" },
  heroSub: { color: "rgba(255,255,255,0.85)", marginTop: 2 },
  toolHeader: { flexDirection: "row", alignItems: "center", marginBottom: spacing.xs },
  toolTitle: { color: theme.text, fontSize: 16, fontWeight: "600", marginLeft: spacing.sm },
  toolBody: { color: theme.textMuted, marginBottom: spacing.sm, lineHeight: 20 },
  step: { color: theme.text, marginVertical: 2, lineHeight: 20 },
  stepNum: { color: theme.accent, fontWeight: "700" },
});
