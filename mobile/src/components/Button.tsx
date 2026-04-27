import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import { theme, radius, spacing } from "../theme/colors";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<Props> = ({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  style,
}) => {
  const isDisabled = !!disabled || !!loading;
  const stylesForVariant = (() => {
    switch (variant) {
      case "secondary":
        return { bg: theme.surfaceAlt, text: theme.text, border: theme.border };
      case "ghost":
        return { bg: "transparent", text: theme.accent, border: "transparent" };
      case "danger":
        return { bg: theme.danger, text: theme.white, border: theme.danger };
      default:
        return { bg: theme.primary, text: theme.white, border: theme.primary };
    }
  })();

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: stylesForVariant.bg,
          borderColor: stylesForVariant.border,
          opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={stylesForVariant.text} />
      ) : (
        <Text style={[styles.label, { color: stylesForVariant.text }]}>{title}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  label: { fontSize: 16, fontWeight: "600" },
});
