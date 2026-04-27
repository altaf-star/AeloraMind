import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { theme, spacing, radius } from "../theme/colors";
import { getEntry, deleteEntry, JournalEntry } from "../api/journal.api";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList, "JournalDetail">;
type R = RouteProp<AppStackParamList, "JournalDetail">;

export const JournalDetailScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<R>();
  const [entry, setEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    getEntry(route.params.entryId).then(setEntry).catch(() => undefined);
  }, [route.params.entryId]);

  const onDelete = () => {
    Alert.alert("Delete entry?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteEntry(route.params.entryId);
          nav.goBack();
        },
      },
    ]);
  };

  if (!entry) {
    return (
      <Screen gradient>
        <Text style={{ color: theme.textMuted }}>Loading…</Text>
      </Screen>
    );
  }

  return (
    <Screen gradient scroll>
      <View style={styles.headerRow}>
        <Pressable onPress={() => nav.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={10}>
          <Ionicons name="trash-outline" size={22} color={theme.danger} />
        </Pressable>
      </View>

      <Text style={styles.title}>{entry.title || "Untitled"}</Text>
      <Text style={styles.meta}>{new Date(entry.createdAt).toLocaleString()}</Text>

      <Card>
        <Text style={styles.body}>{entry.content}</Text>
      </Card>

      {(entry.detectedEmotion || entry.themes.length || entry.insights.length) ? (
        <Card>
          <Text style={styles.sectionTitle}>AI insights</Text>
          {entry.detectedEmotion ? (
            <View style={styles.tagRow}>
              <Text style={styles.label}>Tone:</Text>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{entry.detectedEmotion}</Text>
              </View>
            </View>
          ) : null}
          {entry.themes.length ? (
            <View style={styles.tagRow}>
              <Text style={styles.label}>Themes:</Text>
              {entry.themes.map((t) => (
                <View key={t} style={styles.tag}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {entry.insights.map((i, idx) => (
            <Text key={idx} style={styles.insight}>• {i}</Text>
          ))}
        </Card>
      ) : null}

      <Button title="Talk to Aelora about this" onPress={() => nav.navigate("Checkin")} variant="secondary" />
    </Screen>
  );
};

const styles = StyleSheet.create({
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.md },
  title: { color: theme.text, fontSize: 24, fontWeight: "700" },
  meta: { color: theme.textMuted, marginTop: 4, marginBottom: spacing.md },
  body: { color: theme.text, fontSize: 16, lineHeight: 24 },
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: "600", marginBottom: spacing.sm },
  tagRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", marginBottom: spacing.xs },
  label: { color: theme.textMuted, marginRight: spacing.sm },
  tag: {
    backgroundColor: theme.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginRight: 6,
    marginVertical: 2,
  },
  tagText: { color: theme.accent, fontSize: 12, fontWeight: "600" },
  insight: { color: theme.text, marginTop: spacing.xs, lineHeight: 20 },
});
