import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { theme, spacing } from "../theme/colors";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList>;

const Row: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  hint?: string;
  onPress: () => void;
}> = ({ icon, label, hint, onPress }) => (
  <Pressable onPress={onPress} style={styles.row}>
    <Ionicons name={icon} size={20} color={theme.accent} />
    <View style={{ flex: 1, marginLeft: spacing.md }}>
      <Text style={styles.rowLabel}>{label}</Text>
      {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
    </View>
    <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
  </Pressable>
);

export const SettingsScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { user, signOut } = useAuth();

  return (
    <Screen gradient scroll>
      <View style={styles.headerRow}>
        <Pressable onPress={() => nav.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 26 }} />
      </View>

      <Card>
        <Text style={styles.cardTitle}>Account</Text>
        <Text style={styles.muted}>
          {user?.anonymous ? "Anonymous session" : user?.email ?? "—"}
        </Text>
      </Card>

      <Card>
        <Row
          icon="people-outline"
          label="Trusted contact"
          hint="Who to notify in a crisis"
          onPress={() => nav.navigate("TrustedContact")}
        />
        <View style={styles.divider} />
        <Row
          icon="lock-closed-outline"
          label="Privacy & data"
          onPress={() => nav.navigate("Privacy")}
        />
      </Card>

      <Button title="Sign out" variant="danger" onPress={signOut} />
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
  cardTitle: { color: theme.text, fontSize: 16, fontWeight: "600" },
  muted: { color: theme.textMuted, marginTop: 4 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.md },
  rowLabel: { color: theme.text, fontSize: 15, fontWeight: "500" },
  rowHint: { color: theme.textMuted, fontSize: 12, marginTop: 2 },
  divider: { height: 1, backgroundColor: theme.border },
});
