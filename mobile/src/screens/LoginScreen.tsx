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

type Nav = NativeStackNavigationProp<AuthStackParamList, "Login">;

export const LoginScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { signIn, signInAnonymously } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"none" | "login" | "anon">("none");

  const onLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing info", "Enter your email and password.");
      return;
    }
    try {
      setBusy("login");
      await signIn(email.trim(), password);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error
        || "Sign-in failed";
      Alert.alert("Couldn't sign in", msg);
    } finally {
      setBusy("none");
    }
  };

  const onAnon = async () => {
    try {
      setBusy("anon");
      await signInAnonymously();
    } catch {
      Alert.alert("Couldn't continue anonymously", "Please try again.");
    } finally {
      setBusy("none");
    }
  };

  return (
    <Screen gradient scroll>
      <View style={styles.header}>
        <Text style={styles.brand}>Aelora</Text>
        <Text style={styles.welcome}>Welcome back</Text>
        <Text style={styles.sub}>A safe place to feel, reflect, and grow.</Text>
      </View>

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
        placeholder="••••••••"
      />

      <Button title="Sign in" onPress={onLogin} loading={busy === "login"} style={{ marginTop: spacing.md }} />
      <Button
        title="Continue anonymously"
        onPress={onAnon}
        variant="secondary"
        loading={busy === "anon"}
        style={{ marginTop: spacing.sm }}
      />
      <Button
        title="Create account"
        onPress={() => nav.navigate("Signup")}
        variant="ghost"
        style={{ marginTop: spacing.sm }}
      />

      <Disclaimer />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { alignItems: "center", marginVertical: spacing.xl },
  brand: { color: theme.text, fontSize: 38, fontWeight: "300", letterSpacing: 4 },
  welcome: { color: theme.text, fontSize: 22, fontWeight: "600", marginTop: 16 },
  sub: { color: theme.textMuted, marginTop: 4, textAlign: "center" },
});
