import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import Input from "@/src/components/Input";
import Button from "@/src/components/Button";
import { api } from "@/src/api/client";
import { useCart, useProductCache } from "@/src/store";
import { useToast } from "@/src/components/Toast";

const PAYMENT_METHODS = [
  { key: "razorpay", label: "Razorpay (Cards · UPI · Net Banking)", icon: "card-outline", note: "Coming soon" },
  { key: "cod", label: "Cash on Delivery", icon: "cash-outline" },
];

export default function Checkout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ coupon?: string }>();
  const items = useCart((s) => s.items);
  const clearLocal = useCart((s) => s.clearLocal);
  const cache = useProductCache((s) => s.byId);
  const { show } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [pay, setPay] = useState<"razorpay" | "cod">("cod");
  const [loading, setLoading] = useState(false);

  const subtotal = useMemo(
    () =>
      items.reduce((s, it) => {
        const p = cache[it.product_id];
        return s + (p ? p.price * it.quantity : 0);
      }, 0),
    [items, cache]
  );
  const discount = params.coupon === "SWORD10" ? subtotal * 0.1 : 0;
  const shipping = subtotal > 2000 ? 0 : 99;
  const total = subtotal - discount + shipping;

  const placeOrder = async () => {
    if (!name || !phone || !line1 || !city || !stateName || !pincode) {
      show("Please complete delivery details");
      return;
    }
    if (pay === "razorpay") {
      show("Razorpay coming soon — using Cash on Delivery");
    }
    setLoading(true);
    try {
      const order = await api.createOrder({
        items,
        address: {
          full_name: name,
          phone,
          line1,
          line2,
          city,
          state: stateName,
          pincode,
          country: "India",
        },
        payment_method: pay,
        coupon: params.coupon || null,
      });
      clearLocal();
      router.replace({ pathname: "/order-confirmation", params: { id: order.id } });
    } catch (e: any) {
      show(e?.message || "Could not place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10} testID="checkout-back">
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[fonts.h4, { flex: 1, textAlign: "center" }]}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
          <View style={{ padding: 24 }}>
            <Text style={fonts.captionGold}>STEP 1 · DELIVERY</Text>
            <Text style={[fonts.h3, { marginTop: 6, marginBottom: 24 }]}>Shipping address</Text>

            <Input testID="addr-name" label="Full Name" value={name} onChangeText={setName} placeholder="Alex Carter" />
            <Input testID="addr-phone" label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 98xxxxxx12" />
            <Input testID="addr-line1" label="Address Line 1" value={line1} onChangeText={setLine1} placeholder="Flat / House / Street" />
            <Input testID="addr-line2" label="Address Line 2 (optional)" value={line2} onChangeText={setLine2} placeholder="Landmark / Apt" />
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Input testID="addr-city" label="City" value={city} onChangeText={setCity} placeholder="Mumbai" />
              </View>
              <View style={{ flex: 1 }}>
                <Input testID="addr-state" label="State" value={stateName} onChangeText={setStateName} placeholder="MH" />
              </View>
            </View>
            <Input testID="addr-pincode" label="Pincode" value={pincode} onChangeText={setPincode} keyboardType="number-pad" placeholder="400001" />

            <Text style={[fonts.captionGold, { marginTop: 16 }]}>STEP 2 · PAYMENT</Text>
            <Text style={[fonts.h3, { marginTop: 6, marginBottom: 16 }]}>Choose method</Text>
            {PAYMENT_METHODS.map((m) => (
              <Pressable
                key={m.key}
                testID={`pay-${m.key}`}
                onPress={() => setPay(m.key as any)}
                style={[styles.payRow, pay === m.key && styles.payRowActive]}
              >
                <Ionicons name={m.icon as any} size={22} color={pay === m.key ? colors.gold : colors.text} />
                <View style={{ flex: 1 }}>
                  <Text style={fonts.body}>{m.label}</Text>
                  {m.note ? <Text style={[fonts.bodyDim, { marginTop: 2, fontSize: 12 }]}>{m.note}</Text> : null}
                </View>
                <View style={[styles.radio, pay === m.key && { borderColor: colors.gold }]}>
                  {pay === m.key && <View style={styles.radioDot} />}
                </View>
              </Pressable>
            ))}

            {/* Order Summary */}
            <View style={styles.summary}>
              <Text style={fonts.caption}>ORDER SUMMARY</Text>
              <Row label="Subtotal" value={`₹${subtotal.toLocaleString("en-IN")}`} />
              {discount > 0 && <Row label="Discount" value={`- ₹${discount.toFixed(0)}`} gold />}
              <Row label="Shipping" value={shipping === 0 ? "FREE" : `₹${shipping}`} />
              <View style={styles.divider} />
              <Row label="Total" value={`₹${total.toLocaleString("en-IN")}`} bold />
            </View>
          </View>
        </ScrollView>

        <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
          <Button
            testID="place-order"
            label={`Place Order · ₹${total.toLocaleString("en-IN")}`}
            loading={loading}
            onPress={placeOrder}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Row({ label, value, bold, gold }: { label: string; value: string; bold?: boolean; gold?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 }}>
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  payRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    marginBottom: 10,
  },
  payRowActive: { borderColor: colors.gold, backgroundColor: colors.goldMuted },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.borderMid,
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold },
  summary: { marginTop: 28, padding: 18, backgroundColor: colors.bg2, borderRadius: 8 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
