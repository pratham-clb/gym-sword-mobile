import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import Button from "@/src/components/Button";
import { useToast } from "@/src/components/Toast";

const SAMPLE = [
  {
    label: "Home",
    name: "You",
    line: "Flat 12B, Heritage Towers, Bandra West, Mumbai, MH 400050",
    phone: "+91 99000 12345",
    default: true,
  },
];

export default function Addresses() {
  const router = useRouter();
  const { show } = useToast();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[fonts.h4, { flex: 1, textAlign: "center" }]}>Saved Addresses</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        {SAMPLE.map((a, i) => (
          <View key={i} style={styles.card}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={[fonts.caption, { color: colors.gold }]}>{a.label.toUpperCase()}</Text>
              {a.default ? (
                <View style={styles.pill}>
                  <Text style={styles.pillTxt}>DEFAULT</Text>
                </View>
              ) : null}
            </View>
            <Text style={[fonts.body, { marginTop: 10, fontFamily: "Manrope_600SemiBold" }]}>{a.name}</Text>
            <Text style={[fonts.bodyDim, { marginTop: 4 }]}>{a.line}</Text>
            <Text style={[fonts.bodyDim, { marginTop: 4 }]}>{a.phone}</Text>
          </View>
        ))}

        <View style={{ marginTop: 24 }}>
          <Button
            label="Add New Address"
            variant="secondary"
            onPress={() => show("Address management coming in next update")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  card: {
    backgroundColor: colors.bg2,
    borderRadius: 8,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 999,
  },
  pillTxt: { color: colors.gold, fontFamily: "Outfit_600SemiBold", fontSize: 9, letterSpacing: 1.5 },
});
