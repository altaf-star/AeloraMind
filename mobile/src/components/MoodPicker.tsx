import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme, radius, spacing, moodPalette } from "../theme/colors";

interface Props {
  value: number | null;
  onChange: (score: number, emoji: string) => void;
}

export const MoodPicker: React.FC<Props> = ({ value, onChange }) => (
  <View style={styles.row}>
    {moodPalette.map((m) => {
      const selected = value === m.score;
      return (
        <Pressable
          key={m.score}
          onPress={() => onChange(m.score, m.emoji)}
          style={[
            styles.chip,
            { backgroundColor: selected ? m.color : theme.surfaceAlt, borderColor: m.color },
          ]}
        >
          <Text style={styles.emoji}>{m.emoji}</Text>
          <Text style={[styles.label, { color: selected ? theme.white : theme.textMuted }]}>
            {m.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: spacing.md },
  chip: {
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    alignItems: "center",
  },
  emoji: { fontSize: 28 },
  label: { fontSize: 11, marginTop: 4, fontWeight: "600" },
});
