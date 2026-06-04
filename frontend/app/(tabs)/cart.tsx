import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import { api, Product } from "@/src/api/client";
import { useCart, useProductCache } from "@/src/store";
import Button from "@/src/components/Button";
import { useCallback } from "react";
import { useToast } from "@/src/components/Toast";

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const items = useCart((s) => s.items);
  const loadCart = useCart((s) => s.load);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const cache = useProductCache((s) => s.byId);
  const setMany = useProductCache((s) => s.setMany);
  const { show } = useToast();
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadCart();
    }, [loadCart])
  );

  useEffect(() => {
    const missing = items.map((i) => i.product_id).filter((id) => !cache[id]);
    if (!missing.length) return;
    setLoading(true);
    Promise.all(missing.map((id) => api.product(id).catch(() => null)))
      .then((ps) => {
        const valid = ps.filter(Boolean) as Product[];
        if (valid.length) setMany(valid);
      })
      .finally(() => setLoading(false));
  }, [items, cache, setMany]);

  const subtotal = useMemo(
    () =>
      items.reduce((sum, it) => {
        const p = cache[it.product_id];
        return sum + (p ? p.price * it.quantity : 0);
      }, 0),
    [items, cache]
  );
  const discount = appliedCoupon === "SWORD10" ? subtotal * 0.1 : 0;
  const shipping = subtotal > 2000 || subtotal === 0 ? 0 : 99;
  const total = subtotal - discount + shipping;

  const apply = () => {
    if (coupon.trim().toUpperCase() === "SWORD10") {
      setAppliedCoupon("SWORD10");
      show("Coupon SWORD10 applied — 10% off");
    } else {
      show("Invalid coupon");
    }
  };

  if (loading && items.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.header}>
        <Text style={fonts.captionGold}>YOUR</Text>
        <Text style={[fonts.h1, { marginTop: 6 }]}>Shopping Bag</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bag-outline" size={42} color={colors.textMuted} />
          <Text style={[fonts.h3, { marginTop: 16 }]}>Your bag is empty</Text>
          <Text style={[fonts.bodyDim, { marginTop: 6 }]}>Discover premium activewear.</Text>
          <View style={{ marginTop: 28, width: "70%" }}>
            <Button label="Start Shopping" onPress={() => router.push("/(tabs)/shop")} />
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 200 }}
          >
            {items.map((it) => {
              const p = cache[it.product_id];
              if (!p) return null;
              return (
                <View key={`${it.product_id}-${it.size}-${it.color}`} style={styles.item}>
                  <Image source={{ uri: p.images[0] }} style={styles.itemImg} />
                  <View style={{ flex: 1 }}>
                    <Text style={[fonts.body, { fontFamily: "Manrope_600SemiBold" }]} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text style={[fonts.bodyDim, { marginTop: 4 }]}>
                      {it.color} · Size {it.size}
                    </Text>
                    <View style={styles.itemBottom}>
                      <View style={styles.qty}>
                        <Pressable
                          testID={`cart-dec-${it.product_id}`}
                          hitSlop={8}
                          onPress={() =>
                            it.quantity > 1
                              ? setQty(it.product_id, it.size, it.color, it.quantity - 1)
                              : remove(it.product_id, it.size, it.color)
                          }
                        >
                          <Ionicons name="remove" size={16} color="#fff" />
                        </Pressable>
                        <Text style={styles.qtyN}>{it.quantity}</Text>
                        <Pressable
                          testID={`cart-inc-${it.product_id}`}
                          hitSlop={8}
                          onPress={() => setQty(it.product_id, it.size, it.color, it.quantity + 1)}
                        >
                          <Ionicons name="add" size={16} color="#fff" />
                        </Pressable>
                      </View>
                      <Text style={styles.itemPrice}>
                        ₹{(p.price * it.quantity).toLocaleString("en-IN")}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    testID={`cart-remove-${it.product_id}`}
                    onPress={() => remove(it.product_id, it.size, it.color)}
                    style={styles.trash}
                    hitSlop={10}
                  >
                    <Ionicons name="close" size={18} color={colors.textMuted} />
                  </Pressable>
                </View>
              );
            })}

            {/* Coupon */}
            <View style={styles.couponBox}>
              <Text style={fonts.caption}>HAVE A CODE?</Text>
              <View style={styles.couponRow}>
                <TextInput
                  testID="coupon-input"
                  value={coupon}
                  onChangeText={setCoupon}
                  placeholder="Enter coupon (try SWORD10)"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="characters"
                  style={styles.couponInput}
                />
                <Pressable testID="apply-coupon" onPress={apply} style={styles.couponBtn}>
                  <Text style={styles.couponBtnTxt}>APPLY</Text>
                </Pressable>
              </View>
              {appliedCoupon ? (
                <Text style={[fonts.bodyDim, { marginTop: 8, color: colors.gold }]}>
                  {appliedCoupon} applied
                </Text>
              ) : null}
            </View>

            {/* Summary */}
            <View style={styles.summary}>
              <Text style={fonts.caption}>ORDER SUMMARY</Text>
              <Row label="Subtotal" value={`₹${subtotal.toLocaleString("en-IN")}`} />
              {discount > 0 && (
                <Row label="Discount" value={`- ₹${discount.toFixed(0)}`} highlight />
              )}
              <Row label="Shipping" value={shipping === 0 ? "FREE" : `₹${shipping}`} />
              <View style={styles.divider} />
              <Row label="Total" value={`₹${total.toLocaleString("en-IN")}`} bold />
            </View>
          </ScrollView>

          {/* Sticky checkout */}
          <View style={[styles.checkoutBar, { paddingBottom: insets.bottom + 70 + 12 }]}>
            <View style={styles.checkoutBarInner}>
              <Button
                testID="checkout-cta"
                label={`Checkout · ₹${total.toLocaleString("en-IN")}`}
                onPress={() =>
                  router.push({
                    pathname: "/checkout",
                    params: { coupon: appliedCoupon || "" },
                  })
                }
              />
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  bold,
  highlight,
}: {
  label: string;
  value: string;
  bold?: boolean;
  highlight?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 }}>
      <Text style={[fonts.bodyDim, bold && { color: colors.text, fontFamily: "Manrope_600SemiBold" }]}>
        {label}
      </Text>
      <Text
        style={[
          fonts.body,
          bold && { fontFamily: "Outfit_700Bold", fontSize: 18 },
          highlight && { color: colors.gold },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingVertical: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 48 },
  item: {
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    position: "relative",
  },
  itemImg: { width: 84, height: 108, borderRadius: 4, backgroundColor: colors.bg2 },
  itemBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  qty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
  },
  qtyN: { color: "#fff", fontFamily: "Manrope_600SemiBold", fontSize: 14, minWidth: 14, textAlign: "center" },
  itemPrice: { color: "#fff", fontFamily: "Outfit_600SemiBold", fontSize: 15 },
  trash: { position: "absolute", top: 14, right: 24 },
  couponBox: { padding: 24, gap: 10 },
  couponRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  couponInput: {
    flex: 1,
    height: 44,
    backgroundColor: colors.bg2,
    borderRadius: 4,
    paddingHorizontal: 14,
    color: colors.text,
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
  },
  couponBtn: {
    paddingHorizontal: 18,
    backgroundColor: colors.bg3,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
  },
  couponBtnTxt: { color: colors.gold, fontFamily: "Outfit_600SemiBold", fontSize: 12, letterSpacing: 1 },
  summary: { padding: 24, paddingTop: 0 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  checkoutBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  checkoutBarInner: { paddingHorizontal: 24 },
});
