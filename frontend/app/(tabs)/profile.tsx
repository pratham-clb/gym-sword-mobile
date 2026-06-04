import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import { useAuth } from "@/src/store";

const ITEMS = [
  { icon: "receipt-outline", label: "My Orders", route: "/orders", test: "menu-orders" },
  { icon: "heart-outline", label: "Wishlist", route: "/(tabs)/wishlist", test: "menu-wishlist" },
  { icon: "location-outline", label: "Saved Addresses", route: "/addresses", test: "menu-addresses" },
  { icon: "notifications-outline", label: "Notifications", route: "/notifications", test: "menu-notifications" },
  { icon: "settings-outline", label: "Settings", route: "/settings", test: "menu-settings" },
  { icon: "help-circle-outline", label: "Contact Support", route: "/support", test: "menu-support" },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  const initials = (user?.name || "")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={fonts.captionGold}>ACCOUNT</Text>
          <Text style={[fonts.h1, { marginTop: 6 }]}>Profile</Text>
        </View>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{initials || "GS"}</Text>
          </View>
          <Text style={[fonts.h3, { marginTop: 16 }]}>{user?.name}</Text>
          <Text style={[fonts.bodyDim, { marginTop: 4 }]}>{user?.email}</Text>
          <View style={styles.tier}>
            <Ionicons name="star" size={12} color={colors.gold} />
            <Text style={styles.tierTxt}>OBSIDIAN MEMBER</Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: 24, marginTop: 12 }}>
          {ITEMS.map((it) => (
            <Pressable
              key={it.label}
              testID={it.test}
              onPress={() => router.push(it.route as any)}
              style={styles.row}
            >
              <Ionicons name={it.icon as any} size={20} color={colors.text} />
              <Text style={[fonts.body, { flex: 1 }]}>{it.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ))}

          <Pressable testID="logout-btn" onPress={handleLogout} style={[styles.row, { marginTop: 12 }]}>
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
            <Text style={[fonts.body, { color: colors.error, flex: 1 }]}>Logout</Text>
          </Pressable>
        </View>

        <Text style={styles.version}>GYMSWORD · v1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingVertical: 12 },
  profile: { alignItems: "center", paddingVertical: 24 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg2,
  },
  avatarTxt: { color: colors.gold, fontFamily: "Outfit_700Bold", fontSize: 28, letterSpacing: 1 },
  tier: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    backgroundColor: colors.goldMuted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  tierTxt: { color: colors.gold, fontFamily: "Outfit_600SemiBold", fontSize: 10, letterSpacing: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  version: {
    textAlign: "center",
    color: colors.textMuted,
    fontFamily: "Manrope_500Medium",
    fontSize: 11,
    letterSpacing: 3,
    marginTop: 48,
    marginBottom: 24,
  },
});
