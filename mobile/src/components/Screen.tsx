import React from "react";
import { ScrollView, StyleSheet, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme, spacing } from "../theme/colors";

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  gradient?: boolean;
}

export const Screen: React.FC<Props> = ({ children, scroll, contentStyle, gradient }) => {
  const Body = (
    <SafeAreaView style={styles.safe}>
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.flex, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );

  if (gradient) {
    return (
      <LinearGradient colors={[theme.background, theme.surface]} style={styles.flex}>
        {Body}
      </LinearGradient>
    );
  }
  return <View style={[styles.flex, { backgroundColor: theme.background }]}>{Body}</View>;
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
});
