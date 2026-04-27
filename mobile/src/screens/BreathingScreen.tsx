import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../components/Button";
import { theme, spacing } from "../theme/colors";

type Phase = "inhale" | "hold" | "exhale";

const PATTERN: { phase: Phase; seconds: number; label: string }[] = [
  { phase: "inhale", seconds: 4, label: "Breathe in" },
  { phase: "hold",   seconds: 7, label: "Hold" },
  { phase: "exhale", seconds: 8, label: "Breathe out" },
];

export const BreathingScreen: React.FC = () => {
  const nav = useNavigation();
  const scale = useRef(new Animated.Value(0.55)).current;
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PATTERN[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!running) return;

    const step = PATTERN[phaseIdx];
    Haptics.selectionAsync().catch(() => undefined);

    Animated.timing(scale, {
      toValue: step.phase === "inhale" ? 1 : step.phase === "exhale" ? 0.55 : (scale as Animated.Value & { _value?: number })._value ?? 0.55,
      duration: step.seconds * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();

    setSecondsLeft(step.seconds);
    const tick = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    const advance = setTimeout(() => {
      const next = (phaseIdx + 1) % PATTERN.length;
      if (next === 0) setCycles((c) => c + 1);
      setPhaseIdx(next);
    }, step.seconds * 1000);

    return () => {
      clearInterval(tick);
      clearTimeout(advance);
    };
  }, [phaseIdx, running, scale]);

  const onToggle = () => {
    setRunning((r) => !r);
    if (!running) {
      setPhaseIdx(0);
      setCycles(0);
    } else {
      Animated.timing(scale, { toValue: 0.55, duration: 600, useNativeDriver: true }).start();
    }
  };

  const phase = PATTERN[phaseIdx];

  return (
    <LinearGradient colors={[theme.background, theme.primaryDark]} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => nav.goBack()} hitSlop={10}>
            <Ionicons name="chevron-back" size={26} color={theme.text} />
          </Pressable>
          <Text style={styles.title}>4-7-8 Breathing</Text>
          <View style={{ width: 26 }} />
        </View>

        <View style={styles.center}>
          <Animated.View style={[styles.bubble, { transform: [{ scale }] }]}>
            <Text style={styles.label}>{running ? phase.label : "Ready?"}</Text>
            <Text style={styles.seconds}>{running ? secondsLeft : ""}</Text>
          </Animated.View>

          <Text style={styles.cycles}>
            {running ? `Cycle ${cycles + 1}` : "Tap start when you're ready"}
          </Text>
        </View>

        <View style={styles.controls}>
          <Button title={running ? "Pause" : "Start"} onPress={onToggle} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  title: { color: theme.text, fontSize: 18, fontWeight: "600" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  bubble: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(162, 155, 254, 0.35)",
    borderWidth: 2,
    borderColor: theme.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { color: theme.white, fontSize: 22, fontWeight: "600" },
  seconds: { color: theme.white, fontSize: 56, fontWeight: "200", marginTop: 4 },
  cycles: { color: theme.textMuted, marginTop: spacing.xl, fontSize: 14 },
  controls: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
});
