import React, { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { theme, spacing, radius } from "../theme/colors";
import { listEntries, JournalEntrySummary } from "../api/journal.api";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList>;

export const JournalListScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const [items, setItems] = useState<JournalEntrySummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listEntries(1, 50);
      setItems(data.items);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  return (
    <Screen gradient>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Journal</Text>
          <Text style={styles.sub}>Your private space to think out loud.</Text>
        </View>
        <Pressable
          onPress={() => nav.navigate("JournalEditor")}
          style={styles.fab}
          hitSlop={8}
        >
          <Ionicons name="add" size={26} color={theme.white} />
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Card onPress={() => nav.navigate("JournalDetail", { entryId: item.id })}>
            <View style={styles.row}>
              <Text style={styles.entryTitle} numberOfLines={1}>
                {item.title || "Untitled"}
              </Text>
              {item.detectedEmotion ? (
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{item.detectedEmotion}</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.preview} numberOfLines={3}>{item.preview}</Text>
            <Text style={styles.meta}>
              {new Date(item.createdAt).toLocaleString()}
              {item.themes.length ? `  •  ${item.themes.join(", ")}` : ""}
            </Text>
          </Card>
        )}
        ListEmptyComponent={
          loading ? null : (
            <Card>
              <Text style={styles.entryTitle}>Nothing yet</Text>
              <Text style={styles.preview}>
                Tap + to capture a thought. Even one line counts.
              </Text>
            </Card>
          )
        }
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  title: { color: theme.text, fontSize: 26, fontWeight: "600" },
  sub: { color: theme.textMuted, marginTop: 4 },
  fab: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  entryTitle: { color: theme.text, fontSize: 16, fontWeight: "600", flex: 1 },
  preview: { color: theme.textMuted, marginTop: 4, lineHeight: 20 },
  meta: { color: theme.textMuted, fontSize: 11, marginTop: spacing.sm },
  tag: {
    backgroundColor: theme.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginLeft: spacing.sm,
  },
  tagText: { color: theme.accent, fontSize: 11, fontWeight: "600" },
});
