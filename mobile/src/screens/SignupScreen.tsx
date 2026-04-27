import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { useAuth } from "../context/AuthContext";
import { theme, spacing } from "../theme/colors";
import type { AuthStackParamList } from "../navigation/AuthNavigator";

type Nav = NativeStackNavigationProp<AuthStackParamList, "Signup">;

export const SignupScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (password.length < 8) {
      Alert.alert("Password too short", "Use at least 8 characters.");
      return;
    }
    try {
      setBusy(true);
      await signUp(email.trim(), password, name.trim() || undefined);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error
        || "Sign-up failed";
      Alert.alert("Couldn't create account", msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen gradient scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.sub}>Your data is encrypted and private.</Text>
      </View>

      <Input label="Display name" value={name} onChangeText={setName} placeholder="What should we call you?" />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="At least 8 characters"
      />

      <Button title="Create account" onPress={onSubmit} loading={busy} style={{ marginTop: spacing.md }} />
      <Button
        title="I already have an account"
        onPress={() => nav.goBack()}
        variant="ghost"
        style={{ marginTop: spacing.sm }}
      />

      <Disclaimer />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { marginVertical: spacing.lg },
  title: { color: theme.text, fontSize: 24, fontWeight: "600" },
  sub: { color: theme.textMuted, marginTop: 4 },
});
