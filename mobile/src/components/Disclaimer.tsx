import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme, radius, spacing } from "../theme/colors";

export const Disclaimer: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <View style={[styles.box, compact && styles.compact]}>
    <Ionicons name="information-circle" size={16} color={theme.accent} style={{ marginRight: 6 }} />
    <Text style={styles.text}>
      Aelora is an AI companion, not a therapist. In crisis, contact a local helpline.
    </Text>
  </View>
);

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderColor: theme.border,
  },
  compact: { padding: 6, marginVertical: 4 },
  text: { color: theme.textMuted, fontSize: 12, flex: 1, lineHeight: 16 },
});
