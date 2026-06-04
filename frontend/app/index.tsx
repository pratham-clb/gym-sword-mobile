import React, { useEffect, useMemo } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/src/store";
import { colors } from "@/src/theme";
import { storage } from "@/src/utils/storage";

export default function Splash() {
  const router = useRouter();
  const fade = useMemo(() => new Animated.Value(0), []);
  const scale = useMemo(() => new Animated.Value(0.92), []);
  const hydrate = useAuth((s) => s.hydrate);
  const user = useAuth((s) => s.user);
  const loading = useAuth((s) => s.loading);

  useEffect(() => {
    hydrate();
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(scale, { toValue: 1, duration: 1200, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, [fade, scale, hydrate]);

  useEffect(() => {
    if (loading) return;
    const t = setTimeout(async () => {
      const seenOnboarding = await storage.getItem("gs_onboarded", false);
      if (!seenOnboarding) {
        router.replace("/onboarding");
      } else if (user) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/login");
      }
    }, 1600);
    return () => clearTimeout(t);
  }, [loading, user, router]);

  return (
    <View style={styles.root} testID="splash-screen">
      <LinearGradient
        colors={["#0a0a0a", "#000000", "#0a0a0a"]}
        style={StyleSheet.absoluteFillObject}
      />
      <Animated.View style={{ opacity: fade, transform: [{ scale }], alignItems: "center" }}>
        <View style={styles.logoBox}>
          <Text style={styles.logoMark}>G</Text>
          <View style={styles.bar} />
          <Text style={styles.logoMark}>S</Text>
        </View>
        <Text style={styles.brand}>GYMSWORD</Text>
        <Text style={styles.tagline}>PREMIUM ACTIVEWEAR</Text>
      </Animated.View>
      <Animated.View style={[styles.line, { opacity: fade }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  logoBox: { flexDirection: "row", alignItems: "center", marginBottom: 28 },
  logoMark: {
    color: colors.text,
    fontFamily: "Outfit_700Bold",
    fontSize: 56,
    letterSpacing: -2,
  },
  bar: { width: 2, height: 40, backgroundColor: colors.gold, marginHorizontal: 14 },
  brand: {
    color: colors.text,
    fontFamily: "Outfit_700Bold",
    fontSize: 22,
    letterSpacing: 8,
  },
  tagline: {
    color: colors.gold,
    fontFamily: "Manrope_500Medium",
    fontSize: 10,
    letterSpacing: 4,
    marginTop: 8,
  },
  line: { position: "absolute", bottom: 80, width: 30, height: 1, backgroundColor: colors.gold },
});
