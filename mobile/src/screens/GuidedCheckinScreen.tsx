import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Button } from "../components/Button";
import { Disclaimer } from "../components/Disclaimer";
import { theme, spacing, radius } from "../theme/colors";
import {
  abandonCheckin,
  answerCheckin,
  startCheckin,
  type CheckinStep,
  type CheckinQuestion,
  type CheckinOutcome,
} from "../api/checkin.api";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<AppStackParamList>;

interface QuestionState {
  sessionId: string;
  question: CheckinQuestion;
  progress: number;
}
interface OutcomeState {
  sessionId: string;
  outcome: CheckinOutcome;
  isCrisis: boolean;
}

export const GuidedCheckinScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [question, setQuestion] = useState<QuestionState | null>(null);
  const [outcome, setOutcome] = useState<OutcomeState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fade = useRef(new Animated.Value(1)).current;
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    boot();
    return () => {
      // Best-effort: if the user backs out mid-flow, mark abandoned.
      if (question?.sessionId && !outcome) {
        abandonCheckin(question.sessionId).catch(() => undefined);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const boot = async () => {
    setLoading(true);
    setError(null);
    setOutcome(null);
    try {
      const step = await startCheckin();
      apply(step);
    } catch (e: unknown) {
      setError(extractError(e));
    } finally {
      setLoading(false);
    }
  };

  const apply = (step: CheckinStep) => {
    if (step.kind === "question") {
      transition(() => {
        setQuestion({ sessionId: step.sessionId, question: step.question, progress: step.progress });
        setOutcome(null);
      });
    } else {
      transition(() => {
        setOutcome({ sessionId: step.sessionId, outcome: step.outcome, isCrisis: step.isCrisis });
        setQuestion(null);
      });
    }
  };

  const transition = (mutate: () => void) => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slide, { toValue: -20, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      mutate();
      slide.setValue(20);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 220, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 220, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      ]).start();
    });
  };

  const onPick = async (optionIndex: number) => {
    if (!question || submitting) return;
    Haptics.selectionAsync().catch(() => undefined);
    setSubmitting(true);
    try {
      const step = await answerCheckin({
        sessionId: question.sessionId,
        questionId: question.question.id,
        optionIndex,
      });
      apply(step);
    } catch (e) {
      setError(extractError(e));
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Render states ────────────────────────────────────────────────
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={boot} onBack={() => nav.goBack()} />;
  if (outcome) {
    return (
      <OutcomeView
        outcome={outcome.outcome}
        isCrisis={outcome.isCrisis}
        onRestart={boot}
        onClose={() => nav.goBack()}
        onCta={(route) => nav.navigate(route as never)}
        fade={fade}
        slide={slide}
      />
    );
  }
  if (!question) return null;

  return (
    <LinearGradient colors={[theme.background, theme.surface]} style={styles.fill}>
      <SafeAreaView style={styles.fill} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <Pressable onPress={() => nav.goBack()} hitSlop={10}>
            <Ionicons name="chevron-back" size={26} color={theme.text} />
          </Pressable>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(question.progress * 100, 100)}%` }]} />
          </View>
          <Pressable onPress={boot} hitSlop={10}>
            <Ionicons name="refresh" size={22} color={theme.textMuted} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
            <Text style={styles.aelora}>Aelora</Text>
            <Text style={styles.prompt}>{question.question.prompt}</Text>
            {question.question.options.map((opt) => (
              <Pressable
                key={opt.index}
                disabled={submitting}
                onPress={() => onPick(opt.index)}
                style={({ pressed }) => [
                  styles.option,
                  opt.isCrisis && styles.optionCrisis,
                  pressed && styles.optionPressed,
                  submitting && styles.optionDisabled,
                ]}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    opt.isCrisis && { color: theme.crisis, fontWeight: "700" },
                  ]}
                >
                  {opt.label}
                </Text>
                {opt.isCrisis ? (
                  <Ionicons name="heart-circle" size={20} color={theme.crisis} />
                ) : null}
              </Pressable>
            ))}
          </Animated.View>

          <Disclaimer compact />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

// ─── Sub-views ────────────────────────────────────────────────────────

const LoadingState: React.FC = () => (
  <LinearGradient colors={[theme.background, theme.surface]} style={styles.fill}>
    <View style={styles.center}>
      <ActivityIndicator color={theme.accent} size="large" />
      <Text style={styles.loadingText}>Aelora is getting ready…</Text>
    </View>
  </LinearGradient>
);

const ErrorState: React.FC<{ message: string; onRetry: () => void; onBack: () => void }> = ({
  message,
  onRetry,
  onBack,
}) => (
  <LinearGradient colors={[theme.background, theme.surface]} style={styles.fill}>
    <SafeAreaView style={styles.fill}>
      <View style={[styles.center, { paddingHorizontal: spacing.lg }]}>
        <Ionicons name="cloud-offline" size={36} color={theme.textMuted} />
        <Text style={styles.errorTitle}>Couldn't reach Aelora</Text>
        <Text style={styles.errorBody}>{message}</Text>
        <Button title="Try again" onPress={onRetry} style={{ width: 200, marginTop: spacing.md }} />
        <Button title="Go back" variant="ghost" onPress={onBack} />
      </View>
    </SafeAreaView>
  </LinearGradient>
);

interface OutcomeViewProps {
  outcome: CheckinOutcome;
  isCrisis: boolean;
  onRestart: () => void;
  onClose: () => void;
  onCta: (route: string) => void;
  fade: Animated.Value;
  slide: Animated.Value;
}

const OutcomeView: React.FC<OutcomeViewProps> = ({
  outcome,
  isCrisis,
  onRestart,
  onClose,
  onCta,
  fade,
  slide,
}) => {
  useEffect(() => {
    Haptics.notificationAsync(
      isCrisis ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success,
    ).catch(() => undefined);
  }, [isCrisis]);

  const gradient = isCrisis
    ? [theme.background, "#3B0F1E"]
    : [theme.background, theme.primaryDark];

  return (
    <LinearGradient colors={gradient as [string, string]} style={styles.fill}>
      <SafeAreaView style={styles.fill}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={26} color={theme.text} />
          </Pressable>
          <View style={{ flex: 1 }} />
          <Pressable onPress={onRestart} hitSlop={10}>
            <Ionicons name="refresh" size={22} color={theme.textMuted} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
            {isCrisis ? (
              <View style={styles.crisisChip}>
                <Ionicons name="heart" size={14} color={theme.white} />
                <Text style={styles.crisisChipText}>You matter. Right now.</Text>
              </View>
            ) : (
              <Text style={styles.aelora}>Aelora</Text>
            )}

            <Text style={styles.outcomeTitle}>{outcome.title}</Text>
            <Text style={styles.outcomeSummary}>{outcome.summary}</Text>

            {outcome.topThemes.length > 0 && !isCrisis ? (
              <View style={styles.themesRow}>
                {outcome.topThemes.map((t) => (
                  <View key={t} style={styles.themeChip}>
                    <Text style={styles.themeChipText}>{t.replace(/_/g, " ")}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Text style={styles.suggestionsTitle}>Try one of these</Text>
            {outcome.suggestions.map((s, i) => (
              <View key={i} style={styles.suggestion}>
                <Text style={styles.suggestionBullet}>{i + 1}</Text>
                <Text style={styles.suggestionText}>{s}</Text>
              </View>
            ))}

            {outcome.cta ? (
              <Button
                title={outcome.cta.label}
                onPress={() => onCta(outcome.cta!.route)}
                style={{ marginTop: spacing.lg }}
              />
            ) : null}

            <Button
              title="Start a new check-in"
              variant="secondary"
              onPress={onRestart}
              style={{ marginTop: spacing.sm }}
            />
            <Button title="Close" variant="ghost" onPress={onClose} />

            <Disclaimer compact />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────

function extractError(e: unknown): string {
  const err = e as { response?: { data?: { error?: string } }; message?: string };
  return err.response?.data?.error || err.message || "Something went wrong.";
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.border,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: theme.accent, borderRadius: 2 },
  body: { padding: spacing.lg, paddingBottom: spacing.xl },
  aelora: {
    color: theme.accent,
    fontSize: 13,
    letterSpacing: 3,
    fontWeight: "600",
    marginBottom: spacing.sm,
    textTransform: "uppercase",
  },
  prompt: {
    color: theme.text,
    fontSize: 22,
    fontWeight: "500",
    lineHeight: 30,
    marginBottom: spacing.lg,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.surfaceAlt,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md + 2,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: theme.border,
  },
  optionCrisis: {
    borderColor: theme.crisis,
    backgroundColor: "rgba(233, 69, 96, 0.08)",
  },
  optionPressed: { opacity: 0.7, borderColor: theme.accent },
  optionDisabled: { opacity: 0.5 },
  optionLabel: { color: theme.text, fontSize: 16, flex: 1, lineHeight: 22 },
  loadingText: { color: theme.textMuted, marginTop: spacing.md, fontSize: 14 },
  errorTitle: { color: theme.text, fontSize: 18, fontWeight: "600", marginTop: spacing.md },
  errorBody: { color: theme.textMuted, textAlign: "center", marginTop: 4, lineHeight: 20 },

  crisisChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.crisis,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    marginBottom: spacing.sm,
  },
  crisisChipText: { color: theme.white, fontWeight: "700", fontSize: 11, letterSpacing: 1 },
  outcomeTitle: { color: theme.text, fontSize: 26, fontWeight: "700", lineHeight: 32 },
  outcomeSummary: { color: theme.text, fontSize: 16, lineHeight: 24, marginTop: spacing.md, opacity: 0.9 },
  themesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: spacing.md },
  themeChip: {
    backgroundColor: theme.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  themeChipText: { color: theme.accent, fontSize: 11, fontWeight: "600" },
  suggestionsTitle: {
    color: theme.text,
    fontSize: 14,
    fontWeight: "600",
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  suggestion: {
    flexDirection: "row",
    backgroundColor: theme.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: theme.border,
  },
  suggestionBullet: {
    color: theme.accent,
    fontWeight: "700",
    fontSize: 16,
    marginRight: spacing.sm,
    minWidth: 20,
  },
  suggestionText: { color: theme.text, flex: 1, lineHeight: 22, fontSize: 14 },
});
