import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import { api } from "@/src/api/client";
import Button from "@/src/components/Button";
import { useToast } from "@/src/components/Toast";

export default function OrderDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<any | null>(null);
  const { show } = useToast();

  useEffect(() => {
    if (!id) return;
    api.order(id as string).then(setOrder);
  }, [id]);

  if (!order) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[fonts.h4, { flex: 1, textAlign: "center" }]}>Order Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }}>
        <Text style={fonts.captionGold}>ORDER #{(order.id as string).slice(0, 8).toUpperCase()}</Text>
        <Text style={[fonts.h3, { marginTop: 8 }]}>Tracking</Text>

        <View style={{ marginTop: 18 }}>
          {order.tracking?.map((t: any, i: number) => (
            <View key={i} style={styles.trackRow}>
              <View style={[styles.dot, t.done && { backgroundColor: colors.gold, borderColor: colors.gold }]} />
              {i < order.tracking.length - 1 ? (
                <View style={[styles.line, t.done && { backgroundColor: colors.gold }]} />
              ) : null}
              <View style={{ flex: 1, paddingLeft: 18, paddingBottom: 18 }}>
                <Text style={[fonts.body, t.done ? { color: colors.text } : { color: colors.textMuted }]}>
                  {t.step}
                </Text>
                {t.at ? (
                  <Text style={[fonts.bodyDim, { fontSize: 11, marginTop: 4 }]}>
                    {new Date(t.at).toLocaleString()}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>

        <Text style={[fonts.caption, { marginTop: 24 }]}>ITEMS</Text>
        {order.items.map((it: any, i: number) => (
          <View key={i} style={styles.item}>
            <Image source={{ uri: it.image }} style={styles.itemImg} />
            <View style={{ flex: 1 }}>
              <Text style={[fonts.body, { fontFamily: "Manrope_600SemiBold" }]} numberOfLines={1}>
                {it.name}
              </Text>
              <Text style={[fonts.bodyDim, { marginTop: 4 }]}>
                {it.color} · {it.size} · Qty {it.quantity}
              </Text>
              <Text style={[fonts.body, { marginTop: 6, fontFamily: "Outfit_600SemiBold" }]}>
                ₹{it.line_total.toLocaleString("en-IN")}
              </Text>
            </View>
          </View>
        ))}

        <Text style={[fonts.caption, { marginTop: 24 }]}>SHIPPING ADDRESS</Text>
        <View style={styles.addr}>
          <Text style={fonts.body}>{order.address.full_name}</Text>
          <Text style={[fonts.bodyDim, { marginTop: 4 }]}>
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}, {order.address.city},{" "}
            {order.address.state} {order.address.pincode}
          </Text>
          <Text style={[fonts.bodyDim, { marginTop: 4 }]}>{order.address.phone}</Text>
        </View>

        <Text style={[fonts.caption, { marginTop: 24 }]}>SUMMARY</Text>
        <View style={styles.summary}>
          <Row label="Subtotal" value={`₹${order.subtotal.toLocaleString("en-IN")}`} />
          {order.discount > 0 && <Row label="Discount" value={`- ₹${order.discount.toFixed(0)}`} gold />}
          <Row label="Shipping" value={order.shipping === 0 ? "FREE" : `₹${order.shipping}`} />
          <View style={styles.divider} />
          <Row label="Total" value={`₹${order.total.toLocaleString("en-IN")}`} bold />
        </View>

        <View style={{ marginTop: 28 }}>
          <Button
            testID="download-invoice"
            label="Download Invoice"
            variant="secondary"
            onPress={() => show("Invoice will be emailed to you")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, bold, gold }: { label: string; value: string; bold?: boolean; gold?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 }}>
      <Text style={[fonts.bodyDim, bold && { color: colors.text, fontFamily: "Manrope_600SemiBold" }]}>{label}</Text>
      <Text
        style={[
          fonts.body,
          bold && { fontFamily: "Outfit_700Bold", fontSize: 18 },
          gold && { color: colors.gold },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  top: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  trackRow: { flexDirection: "row", position: "relative" },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.borderMid,
    backgroundColor: colors.bg,
    marginTop: 4,
    zIndex: 2,
  },
  line: {
    position: "absolute",
    left: 6,
    top: 18,
    bottom: -4,
    width: 2,
    backgroundColor: colors.border,
  },
  item: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemImg: { width: 64, height: 84, borderRadius: 4, backgroundColor: colors.bg2 },
  addr: { marginTop: 12, padding: 14, backgroundColor: colors.bg2, borderRadius: 8 },
  summary: { marginTop: 12, padding: 16, backgroundColor: colors.bg2, borderRadius: 8 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
});
