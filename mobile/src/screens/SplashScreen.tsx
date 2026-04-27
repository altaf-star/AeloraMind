import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../theme/colors";

/**
 * Shown after the native splash hides and before the auth state has loaded.
 * The logo fades in, gently breathes (pulse), and the wordmark + tagline
 * appear underneath. Once auth resolves, RootNavigator unmounts this screen.
 */
export const SplashScreen: React.FC = () => {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    // Initial fade-in.
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Continuous gentle "breathing" loop: 1.0 → 1.04 → 1.0
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.04,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1.0,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    });
  }, [fade, scale]);

  return (
    <LinearGradient colors={[theme.background, theme.surface]} style={styles.fill}>
      <View style={styles.center}>
        <Animated.View
          style={{
            opacity: fade,
            transform: [{ scale }],
            alignItems: "center",
          }}
        >
          <Image
            source={require("../../assets/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.tagline}>Talk · Reflect · Heal</Text>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { width: 220, height: 220 },
  tagline: {
    color: theme.textMuted,
    marginTop: 12,
    fontSize: 12,
    letterSpacing: 4,
    textTransform: "uppercase",
  },
});
