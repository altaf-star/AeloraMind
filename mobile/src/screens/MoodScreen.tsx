import React, { useCallback, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { MoodPicker } from "../components/MoodPicker";
import { theme, spacing } from "../theme/colors";
import { getHistory, logMood, MoodLog } from "../api/mood.api";

export const MoodScreen: React.FC = () => {
  const [score, setScore] = useState<number | null>(null);
  const [emoji, setEmoji] = useState<string>("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<MoodLog[]>([]);

  const refresh = useCallback(() => {
    getHistory(7)
      .then((r) => setHistory(r.logs.reverse()))
      .catch(() => undefined);
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const onSave = async () => {
    if (score === null) {
      Alert.alert("Pick a mood", "Tap one of the emojis above first.");
      return;
    }
    try {
      setBusy(true);
      await logMood({ moodScore: score, emoji, note: note.trim() || undefined });
      setScore(null);
      setEmoji("");
      setNote("");
      refresh();
    } catch {
      Alert.alert("Couldn't save", "Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen gradient scroll>
      <Text style={styles.title}>How are you feeling?</Text>
      <Text style={styles.sub}>Tap a mood and add a quick note if you want.</Text>

      <Card>
        <MoodPicker value={score} onChange={(s, e) => { setScore(s); setEmoji(e); }} />
        <Input
          label="What's behind it? (optional)"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
          placeholder="A line or two is enough…"
          style={{ minHeight: 70, textAlignVertical: "top" }}
        />
        <Button title="Save mood" onPress={onSave} loading={busy} />
      </Card>

      <Text style={styles.subTitle}>Last 7 days</Text>
      {history.length === 0 ? (
        <Card><Text style={styles.muted}>No logs yet — today's a great place to start.</Text></Card>
      ) : (
        <Card>
          <View style={styles.row}>
            {history.map((h) => (
              <View key={h.id} style={styles.dayCol}>
                <Text style={styles.dayEmoji}>{h.emoji}</Text>
                <Text style={styles.dayLabel}>
                  {new Date(h.date).toLocaleDateString(undefined, { weekday: "short" })}
                </Text>
                <View
                  style={[
                    styles.bar,
                    { height: 8 + h.moodScore * 8, backgroundColor: theme.accent },
                  ]}
                />
              </View>
            ))}
          </View>
        </Card>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: { color: theme.text, fontSize: 24, fontWeight: "600" },
  sub: { color: theme.textMuted, marginTop: 4, marginBottom: spacing.md },
  subTitle: { color: theme.text, fontSize: 17, fontWeight: "600", marginTop: spacing.md, marginBottom: spacing.sm },
  muted: { color: theme.textMuted },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  dayCol: { alignItems: "center", flex: 1 },
  dayEmoji: { fontSize: 22 },
  dayLabel: { color: theme.textMuted, fontSize: 11, marginTop: 4 },
  bar: { width: 14, borderRadius: 6, marginTop: 6 },
});
