import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { theme, spacing } from "../theme/colors";

const Section: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <Card>
    <Text style={styles.sectionTitle}>{title}</Text>
    <Text style={styles.sectionBody}>{body}</Text>
  </Card>
);

export const PrivacyScreen: React.FC = () => {
  const nav = useNavigation();
  return (
    <Screen gradient scroll>
      <View style={styles.headerRow}>
        <Pressable onPress={() => nav.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Text style={styles.title}>Privacy & data</Text>
        <View style={{ width: 26 }} />
      </View>

      <Section
        title="What we store"
        body="Your account, chat messages, mood logs, and journal entries. Sensitive content is encrypted at rest with AES-256-GCM."
      />
      <Section
        title="Anonymous mode"
        body="If you signed in anonymously, we never collected your email. Your account is keyed to a random device token only."
      />
      <Section
        title="AI processing"
        body="Your messages are sent to our AI service for emotion and crisis analysis. They are not used to train external models."
      />
      <Section
        title="Crisis detection"
        body="We scan your messages for crisis signals. If detected, we surface helplines — we do NOT contact emergency services on your behalf without your action."
      />
      <Section
        title="Your control"
        body="You can clear your chat history, delete journal entries, or sign out at any time from Settings."
      />
      <Section
        title="Not medical care"
        body="Aelora Mind is a self-help companion. It is not a substitute for therapy, diagnosis, or emergency services."
      />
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
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: "600", marginBottom: spacing.xs },
  sectionBody: { color: theme.textMuted, lineHeight: 20 },
});
