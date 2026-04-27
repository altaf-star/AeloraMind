import React from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "./Button";
import { theme, radius, spacing } from "../theme/colors";
import type { CrisisAssessment, CrisisLevel } from "../api/crisis.api";

interface Props {
  assessment: CrisisAssessment;
  onNotifyContact?: () => void;
  onDismiss?: () => void;
}

export const CrisisBanner: React.FC<Props> = ({ assessment, onNotifyContact, onDismiss }) => {
  if (assessment.level === "none") return null;

  const top = assessment.helplines[0];
  const callTop = () => {
    if (!top) return;
    const num = top.number.replace(/[^0-9+]/g, "");
    Linking.openURL(`tel:${num}`).catch(() => undefined);
  };

  return (
    <View style={[styles.container, levelStyles[assessment.level]]}>
      <View style={styles.header}>
        <Ionicons name="heart-circle" size={22} color={theme.white} />
        <Text style={styles.title}>You're not alone</Text>
        {onDismiss ? (
          <Ionicons name="close" size={20} color={theme.white} onPress={onDismiss} style={styles.close} />
        ) : null}
      </View>

      <Text style={styles.body}>{assessment.suggestion}</Text>

      {top ? (
        <View style={styles.helplineRow}>
          <Text style={styles.helplineLabel}>{top.region} • {top.name}</Text>
          <Text style={styles.helplineNumber}>{top.number}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {top ? <Button title={`Call ${top.number}`} onPress={callTop} variant="danger" style={styles.action} /> : null}
        {onNotifyContact ? (
          <Button title="Notify trusted contact" onPress={onNotifyContact} variant="secondary" style={styles.action} />
        ) : null}
      </View>
    </View>
  );
};

const levelStyles: Record<CrisisLevel, { backgroundColor?: string }> = {
  low: { backgroundColor: "#7B5BD6" },
  moderate: { backgroundColor: "#C24757" },
  high: { backgroundColor: theme.crisis },
  none: {},
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    padding: spacing.md,
    marginVertical: spacing.sm,
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: spacing.xs },
  title: { color: theme.white, fontWeight: "700", marginLeft: spacing.xs, fontSize: 15, flex: 1 },
  close: { paddingHorizontal: 4 },
  body: { color: theme.white, fontSize: 14, lineHeight: 20, marginBottom: spacing.sm },
  helplineRow: { marginBottom: spacing.sm },
  helplineLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  helplineNumber: { color: theme.white, fontSize: 18, fontWeight: "700" },
  actions: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  action: { flexGrow: 1, minWidth: 140 },
});
