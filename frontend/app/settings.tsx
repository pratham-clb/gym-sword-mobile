import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";

export default function Settings() {
  const router = useRouter();
  const [dark, setDark] = useState(true);
  const [notif, setNotif] = useState(true);
  const [marketing, setMarketing] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[fonts.h4, { flex: 1, textAlign: "center" }]}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={fonts.caption}>APPEARANCE</Text>
        <Row label="Dark Mode" value={dark} onChange={setDark} note="The only mode worthy of GymSword" />

        <Text style={[fonts.caption, { marginTop: 28 }]}>NOTIFICATIONS</Text>
        <Row label="Order Updates" value={notif} onChange={setNotif} />
        <Row label="Marketing & New Drops" value={marketing} onChange={setMarketing} />

        <Text style={[fonts.caption, { marginTop: 28 }]}>LEGAL</Text>
        <LinkRow label="Privacy Policy" />
        <LinkRow label="Terms & Conditions" />
        <LinkRow label="Return & Refund Policy" />
        <LinkRow label="Shipping Policy" />

        <Text style={[fonts.caption, { marginTop: 28 }]}>FUTURE FEATURES</Text>
        <FeatureRow label="Virtual Try-On" />
        <FeatureRow label="AI Stylist" />
        <FeatureRow label="Loyalty Rewards" />

        <Text style={styles.version}>GYMSWORD · v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  onChange,
  note,
}: {
  label: string;
  value: boolean;
  onChange: (b: boolean) => void;
  note?: string;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={fonts.body}>{label}</Text>
        {note ? <Text style={[fonts.bodyDim, { marginTop: 2, fontSize: 12 }]}>{note}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.gold, false: colors.border }}
        thumbColor={"#fff"}
      />
    </View>
  );
}

function LinkRow({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <Text style={[fonts.body, { flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </View>
  );
}

function FeatureRow({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <Text style={[fonts.body, { flex: 1 }]}>{label}</Text>
      <View style={styles.soonPill}>
        <Text style={styles.soonTxt}>SOON</Text>
      </View>
    </View>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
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
  },
  soonPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  soonTxt: { color: colors.gold, fontFamily: "Outfit_600SemiBold", fontSize: 10, letterSpacing: 1.5 },
});
