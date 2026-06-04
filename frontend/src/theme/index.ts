export const colors = {
  bg: "#050505",
  bg2: "#0F0F0F",
  bg3: "#1A1A1A",
  text: "#FFFFFF",
  textDim: "#A1A1AA",
  textMuted: "#71717A",
  gold: "#C9A961",
  goldMuted: "rgba(201, 169, 97, 0.18)",
  border: "#27272A",
  borderMid: "#3F3F46",
  error: "#D03027",
  success: "#2C7A4B",
};

export const radii = {
  sm: 4,
  md: 8,
  lg: 16,
  pill: 9999,
};

export const space = {
  screen: 24,
  gap: 16,
  section: 40,
};

export const fonts = {
  h1: { fontFamily: "Outfit_700Bold", fontSize: 36, letterSpacing: -1, lineHeight: 44, color: colors.text },
  h2: { fontFamily: "Outfit_600SemiBold", fontSize: 28, letterSpacing: -0.5, lineHeight: 34, color: colors.text },
  h3: { fontFamily: "Outfit_600SemiBold", fontSize: 22, lineHeight: 28, color: colors.text },
  h4: { fontFamily: "Outfit_600SemiBold", fontSize: 18, lineHeight: 24, color: colors.text },
  bodyLg: { fontFamily: "Manrope_400Regular", fontSize: 18, lineHeight: 26, color: colors.text },
  body: { fontFamily: "Manrope_400Regular", fontSize: 15, lineHeight: 22, color: colors.text },
  bodyDim: { fontFamily: "Manrope_400Regular", fontSize: 14, lineHeight: 20, color: colors.textDim },
  caption: {
    fontFamily: "Manrope_500Medium",
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase" as const,
    color: colors.textDim,
  },
  captionGold: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase" as const,
    color: colors.gold,
  },
  button: { fontFamily: "Outfit_600SemiBold", fontSize: 15, letterSpacing: 0.5, textTransform: "uppercase" as const },
};
