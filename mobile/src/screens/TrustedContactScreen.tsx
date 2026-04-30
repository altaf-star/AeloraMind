import React, { useEffect, useState } from "react";
import { Alert, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { theme, spacing, radius } from "../theme/colors";
import { getTrustedContact, setTrustedContact, TrustedContact } from "../api/crisis.api";

const REACH_OUT_MESSAGE =
  "I'm reaching out because I'm not feeling okay and I trust you. Could we talk?";

const cleanPhone = (raw: string) => raw.replace(/[^0-9+]/g, "");

async function openOrAlert(url: string, fallback: string) {
  // Don't `canOpenURL`-check on Android: standalone APKs can't see app
  // packages they haven't declared in <queries>, so the check returns
  // false even when the target app is installed. Just try to open.
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Can't open", fallback);
  }
}

export const TrustedContactScreen: React.FC = () => {
  const nav = useNavigation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [existing, setExisting] = useState<TrustedContact | null>(null);

  useEffect(() => {
    getTrustedContact()
      .then((c) => {
        if (c) {
          setExisting(c);
          setName(c.name);
          setPhone(c.phone ?? "");
          setEmail(c.email ?? "");
        }
      })
      .catch(() => undefined);
  }, []);

  const onSave = async () => {
    if (!name.trim() || (!phone.trim() && !email.trim())) {
      Alert.alert("Missing info", "Add a name and at least a phone number or email.");
      return;
    }
    try {
      setBusy(true);
      const saved = await setTrustedContact({
        name: name.trim(),
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
      });
      setExisting(saved);
      Alert.alert("Saved", "Your trusted contact is set.");
    } catch {
      Alert.alert("Couldn't save", "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const callNow = () => {
    if (!existing?.phone) return;
    openOrAlert(`tel:${cleanPhone(existing.phone)}`, "Phone dialler is unavailable on this device.");
  };

  const smsNow = () => {
    if (!existing?.phone) return;
    const num = cleanPhone(existing.phone);
    // Android prefers `?`, iOS prefers `&` — we use the platform-native form.
    const sep = Platform.OS === "ios" ? "&" : "?";
    const url = `sms:${num}${sep}body=${encodeURIComponent(REACH_OUT_MESSAGE)}`;
    openOrAlert(url, "No SMS app is available.");
  };

  const whatsappNow = () => {
    if (!existing?.phone) return;
    const num = cleanPhone(existing.phone).replace(/^\+/, "");
    const url = `whatsapp://send?phone=${num}&text=${encodeURIComponent(REACH_OUT_MESSAGE)}`;
    openOrAlert(url, "WhatsApp isn't installed.");
  };

  const emailNow = () => {
    if (!existing?.email) return;
    const url = `mailto:${existing.email}?subject=${encodeURIComponent(
      "Just need to talk",
    )}&body=${encodeURIComponent(REACH_OUT_MESSAGE)}`;
    openOrAlert(url, "No email app is available.");
  };

  return (
    <Screen gradient scroll>
      <View style={styles.headerRow}>
        <Pressable onPress={() => nav.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Text style={styles.title}>Trusted contact</Text>
        <View style={{ width: 26 }} />
      </View>

      <Card>
        <Text style={styles.intro}>
          Pick one person who you'd want to reach if you're struggling. Aelora won't
          contact them automatically — you always tap to send.
        </Text>
      </Card>

      <Input label="Name" value={name} onChangeText={setName} placeholder="e.g. Mom, Sam" />
      <Input
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="Optional, include country code (+92...)"
      />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="Optional"
      />

      <Button title="Save" onPress={onSave} loading={busy} />

      {existing ? (
        <Card style={{ marginTop: spacing.md }}>
          <Text style={styles.reachTitle}>Reach out to {existing.name}</Text>
          <Text style={styles.reachSub}>Pick how you'd like to message them.</Text>

          <View style={styles.actionsRow}>
            {existing.phone ? (
              <Pressable onPress={callNow} style={[styles.action, { borderColor: theme.success }]}>
                <Ionicons name="call" size={22} color={theme.success} />
                <Text style={styles.actionLabel}>Call</Text>
              </Pressable>
            ) : null}

            {existing.phone ? (
              <Pressable onPress={smsNow} style={[styles.action, { borderColor: theme.accent }]}>
                <Ionicons name="chatbubble" size={22} color={theme.accent} />
                <Text style={styles.actionLabel}>SMS</Text>
              </Pressable>
            ) : null}

            {existing.phone ? (
              <Pressable onPress={whatsappNow} style={[styles.action, { borderColor: "#25D366" }]}>
                <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
                <Text style={styles.actionLabel}>WhatsApp</Text>
              </Pressable>
            ) : null}

            {existing.email ? (
              <Pressable onPress={emailNow} style={[styles.action, { borderColor: theme.warning }]}>
                <Ionicons name="mail" size={22} color={theme.warning} />
                <Text style={styles.actionLabel}>Email</Text>
              </Pressable>
            ) : null}
          </View>
        </Card>
      ) : null}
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
  intro: { color: theme.textMuted, lineHeight: 20 },
  reachTitle: { color: theme.text, fontSize: 16, fontWeight: "600" },
  reachSub: { color: theme.textMuted, marginTop: 4, marginBottom: spacing.md },
  actionsRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  action: {
    flexBasis: "47%",
    flexGrow: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    backgroundColor: theme.surfaceAlt,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
  },
  actionLabel: { color: theme.text, fontWeight: "600" },
});
