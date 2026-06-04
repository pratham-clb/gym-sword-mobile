import React, { useEffect, useMemo } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors, fonts } from "@/src/theme";
import Button from "@/src/components/Button";

export default function OrderConfirmation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fade = useMemo(() => new Animated.Value(0), []);
  const scale = useMemo(() => new Animated.Value(0.6), []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 6 }),
    ]).start();
  }, [fade, scale]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <View style={styles.container}>
        <Animated.View style={{ opacity: fade, transform: [{ scale }], alignItems: "center" }}>
          <View style={styles.check}>
            <Ionicons name="checkmark" size={42} color={colors.gold} />
          </View>
          <Text style={[fonts.captionGold, { marginTop: 28 }]}>ORDER CONFIRMED</Text>
          <Text style={[fonts.h1, { textAlign: "center", marginTop: 12 }]}>
            Thank you.{"\n"}You're a GymSword.
          </Text>
          <Text style={[fonts.bodyDim, { textAlign: "center", marginTop: 14, paddingHorizontal: 32 }]}>
            Your premium activewear is being prepared with care. We'll send you updates as it ships.
          </Text>

          {id ? (
            <View style={styles.orderBox}>
              <Text style={fonts.caption}>ORDER ID</Text>
              <Text style={[fonts.body, { marginTop: 6, fontFamily: "Outfit_600SemiBold" }]}>
                #{(id as string).slice(0, 8).toUpperCase()}
              </Text>
            </View>
          ) : null}
        </Animated.View>

        <View style={{ width: "100%", gap: 12, paddingBottom: insets.bottom }}>
          <Button
            testID="view-order"
            label="Track My Order"
            onPress={() => router.replace(`/orders/${id}`)}
          />
          <Pressable testID="continue-shopping" onPress={() => router.replace("/(tabs)")}>
            <Text style={[fonts.body, { color: colors.gold, textAlign: "center", paddingVertical: 12 }]}>
              Continue Shopping
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: "center", justifyContent: "space-between", paddingTop: 80 },
  check: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.goldMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.gold,
  },
  orderBox: {
    marginTop: 36,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: "center",
  },
});
