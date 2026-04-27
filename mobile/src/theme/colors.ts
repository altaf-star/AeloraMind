/**
 * Calming, accessible palette: deep indigo + lavender accents,
 * with soft pastels for mood swatches.
 */
export const theme = {
  primary: "#6C5CE7",      // lavender-indigo
  primaryDark: "#4B3FB3",
  accent: "#A29BFE",       // soft lilac
  background: "#0F0B23",   // deep night sky
  surface: "#1B1140",      // card surface
  surfaceAlt: "#241A52",
  text: "#F5F3FF",
  textMuted: "#B7B0E0",
  border: "#2E2466",
  success: "#26C281",
  warning: "#F4B400",
  danger: "#FF6B6B",
  crisis: "#E94560",
  white: "#FFFFFF",
  shadow: "rgba(0, 0, 0, 0.25)",
} as const;

export const moodPalette = [
  { score: 1, emoji: "😣", label: "Awful",   color: "#E94560" },
  { score: 2, emoji: "😕", label: "Low",     color: "#FF8C7C" },
  { score: 3, emoji: "😐", label: "Okay",    color: "#F4B400" },
  { score: 4, emoji: "🙂", label: "Good",    color: "#7BCFB8" },
  { score: 5, emoji: "😄", label: "Great",   color: "#26C281" },
] as const;

export const radius = { sm: 8, md: 14, lg: 20, xl: 28 };
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export type Theme = typeof theme;
