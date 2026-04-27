import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { theme, spacing, radius } from "../theme/colors";
import { createEntry } from "../api/journal.api";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList, "JournalEditor">;

export const JournalEditorScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  const onSave = async () => {
    if (!content.trim()) {
      Alert.alert("Empty entry", "Write at least a sentence before saving.");
      return;
    }
    try {
      setBusy(true);
      const saved = await createEntry({
        title: title.trim() || undefined,
        content: content.trim(),
      });
      nav.replace("JournalDetail", { entryId: saved.id });
    } catch {
      Alert.alert("Couldn't save", "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => nav.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Text style={styles.headerTitle}>New entry</Text>
        <View style={{ width: 26 }} />
      </View>

      <View style={styles.body}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title (optional)"
          placeholderTextColor={theme.textMuted}
          style={styles.titleInput}
          maxLength={120}
        />
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="What's on your mind today?"
          placeholderTextColor={theme.textMuted}
          style={styles.contentInput}
          multiline
          textAlignVertical="top"
          maxLength={20000}
        />
        <Disclaimer compact />
        <Button title="Save & analyze" onPress={onSave} loading={busy} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerTitle: { color: theme.text, fontSize: 17, fontWeight: "600" },
  body: { flex: 1, padding: spacing.md },
  titleInput: {
    color: theme.text,
    fontSize: 22,
    fontWeight: "600",
    paddingVertical: spacing.sm,
  },
  contentInput: {
    flex: 1,
    color: theme.text,
    fontSize: 16,
    lineHeight: 22,
    backgroundColor: theme.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderColor: theme.border,
  },
});
