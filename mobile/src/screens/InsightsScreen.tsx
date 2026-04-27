import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { theme, spacing, moodPalette } from "../theme/colors";
import { getInsights, MoodInsights } from "../api/mood.api";

const moodColor = (score: number) =>
  moodPalette.find((m) => m.score === score)?.color ?? theme.accent;

const Sparkline: React.FC<{ series: { date: string; score: number }[] }> = ({ series }) => {
  if (!series.length) return null;
  return (
    <View style={styles.sparkRow}>
      {series.map((p, i) => (
        <View
          key={i}
          style={[
            styles.sparkBar,
            { height: 12 + p.score * 14, backgroundColor: moodColor(p.score) },
          ]}
        />
      ))}
    </View>
  );
};

export const InsightsScreen: React.FC = () => {
  const [data, setData] = useState<MoodInsights | null>(null);

  useFocusEffect(
    useCallback(() => {
      getInsights().then(setData).catch(() => undefined);
    }, []),
  );

  if (!data) {
    return (
      <Screen gradient><Text style={styles.muted}>Loading insights…</Text></Screen>
    );
  }

  if (data.weeklyAverage === null) {
    return (
      <Screen gradient>
        <Text style={styles.title}>Insights</Text>
        <Card>
          <Text style={styles.cardTitle}>Not enough data yet</Text>
          <Text style={styles.muted}>
            Log your mood for a few days and patterns will start to show up here.
          </Text>
        </Card>
      </Screen>
    );
  }

  const trendCopy =
    data.trend === "improving"
      ? "Trending up — whatever you're doing is working."
      : data.trend === "declining"
        ? "Heavier stretch lately. Be extra kind to yourself."
        : "Steady. Stability is its own win.";

  return (
    <Screen gradient scroll>
      <Text style={styles.title}>Insights</Text>
      <Text style={styles.sub}>A view of your last 30 days.</Text>

      <Card>
        <Text style={styles.cardTitle}>Mood trend</Text>
        <Sparkline series={data.series} />
        <Text style={styles.muted}>{trendCopy}</Text>
      </Card>

      <View style={styles.row}>
        <Card style={styles.flex1}>
          <Text style={styles.smallLabel}>Weekly avg</Text>
          <Text style={styles.bigNumber}>{data.weeklyAverage?.toFixed(1)}</Text>
        </Card>
        <View style={{ width: spacing.md }} />
        <Card style={styles.flex1}>
          <Text style={styles.smallLabel}>Monthly avg</Text>
          <Text style={styles.bigNumber}>{data.monthlyAverage?.toFixed(1)}</Text>
        </Card>
      </View>

      <Card>
        <Text style={styles.cardTitle}>Streak</Text>
        <Text style={styles.bigNumber}>🔥 {data.streak} days</Text>
        <Text style={styles.muted}>Consecutive days you've logged your mood.</Text>
      </Card>

      {data.bestDay ? (
        <Card>
          <Text style={styles.cardTitle}>Best day</Text>
          <Text style={styles.bigEmoji}>{data.bestDay.emoji}</Text>
          <Text style={styles.muted}>
            {new Date(data.bestDay.date).toLocaleDateString(undefined, {
              weekday: "long", month: "short", day: "numeric",
            })}
          </Text>
        </Card>
      ) : null}

      {data.worstDay ? (
        <Card>
          <Text style={styles.cardTitle}>Hardest day</Text>
          <Text style={styles.bigEmoji}>{data.worstDay.emoji}</Text>
          <Text style={styles.muted}>
            {new Date(data.worstDay.date).toLocaleDateString(undefined, {
              weekday: "long", month: "short", day: "numeric",
            })}
            {" — what helped you get through it?"}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: { color: theme.text, fontSize: 26, fontWeight: "600" },
  sub: { color: theme.textMuted, marginTop: 4, marginBottom: spacing.md },
  cardTitle: { color: theme.text, fontSize: 17, fontWeight: "600", marginBottom: spacing.sm },
  muted: { color: theme.textMuted, marginTop: 4 },
  smallLabel: { color: theme.textMuted, fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 1 },
  bigNumber: { color: theme.accent, fontSize: 38, fontWeight: "700", marginTop: 4 },
  bigEmoji: { fontSize: 40, marginVertical: 4 },
  row: { flexDirection: "row" },
  flex1: { flex: 1 },
  sparkRow: { flexDirection: "row", alignItems: "flex-end", height: 80, gap: 3, marginVertical: spacing.sm },
  sparkBar: { flex: 1, borderRadius: 3 },
});
