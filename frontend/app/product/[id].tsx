import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, fonts } from "@/src/theme";
import { api, Product } from "@/src/api/client";
import { useCart, useWishlist } from "@/src/store";
import { useToast } from "@/src/components/Toast";

const { width } = Dimensions.get("window");
const HERO_H = width * 1.25;

const REVIEWS = [
  { name: "Aarav K.", rating: 5, body: "Quality is unreal. Feels like Tom Ford for the gym." },
  { name: "Meera S.", rating: 5, body: "Fit is sculpted, fabric is buttery. Worth every rupee." },
  { name: "Karan D.", rating: 4, body: "Premium feel, runs slightly slim. Size up if in between." },
];

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [product, setProduct] = useState<Product | null>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const add = useCart((s) => s.add);
  const wished = useWishlist((s) => (id ? s.ids.includes(id as string) : false));
  const toggle = useWishlist((s) => s.toggle);
  const { show } = useToast();

  useEffect(() => {
    if (!id) return;
    api.product(id as string).then((p) => {
      setProduct(p);
      setSize(p.sizes[0]);
      setColor(p.colors[0]);
    });
  }, [id]);

  if (!product) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  const handleAdd = async (buyNow: boolean) => {
    if (!size || !color) {
      show("Please choose a size and color");
      return;
    }
    await add({ product_id: product.id, quantity: 1, size, color });
    if (buyNow) {
      router.push("/checkout");
    } else {
      show("Added to bag");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        {/* Image gallery */}
        <View style={{ height: HERO_H }}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setImgIdx(Math.round(e.nativeEvent.contentOffset.x / width))}
          >
            {product.images.map((img, i) => (
              <Image key={i} source={{ uri: img }} style={{ width, height: HERO_H, resizeMode: "cover" }} />
            ))}
          </ScrollView>
          <LinearGradient
            colors={["rgba(0,0,0,0.4)", "transparent"]}
            style={{ ...StyleSheet.absoluteFillObject, height: 120 }}
          />
          <SafeAreaView style={styles.topBar} edges={["top"]} pointerEvents="box-none">
            <Pressable testID="detail-back" onPress={() => router.back()} style={styles.iconBtn} hitSlop={10}>
              <Ionicons name="chevron-back" size={22} color="#fff" />
            </Pressable>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                testID="detail-wishlist"
                onPress={() => toggle(product.id)}
                style={styles.iconBtn}
                hitSlop={10}
              >
                <Ionicons
                  name={wished ? "heart" : "heart-outline"}
                  size={20}
                  color={wished ? colors.gold : "#fff"}
                />
              </Pressable>
              <Pressable onPress={() => router.push("/(tabs)/cart")} style={styles.iconBtn} hitSlop={10}>
                <Ionicons name="bag-outline" size={20} color="#fff" />
              </Pressable>
            </View>
          </SafeAreaView>
          <View style={styles.imgDots}>
            {product.images.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === imgIdx && { backgroundColor: colors.gold, width: 18 }]}
              />
            ))}
          </View>
        </View>

        {/* Info */}
        <View style={styles.body}>
          {product.tag ? <Text style={fonts.captionGold}>{product.tag}</Text> : null}
          <Text style={[fonts.h2, { marginTop: 8 }]}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price.toLocaleString("en-IN")}</Text>
            {product.original_price ? (
              <Text style={styles.strike}>₹{product.original_price.toLocaleString("en-IN")}</Text>
            ) : null}
            <View style={styles.rating}>
              <Ionicons name="star" size={12} color={colors.gold} />
              <Text style={styles.ratingTxt}>
                {product.rating} · {product.reviews_count}
              </Text>
            </View>
          </View>

          <Text style={[fonts.bodyDim, { marginTop: 18 }]}>{product.description}</Text>

          {/* Color */}
          <Text style={[fonts.caption, { marginTop: 28, marginBottom: 12 }]}>COLOR · {color}</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {product.colors.map((c) => (
              <Pressable
                key={c}
                testID={`color-${c}`}
                onPress={() => setColor(c)}
                style={[styles.colorChip, color === c && styles.colorChipActive]}
              >
                <Text style={[styles.colorTxt, color === c && { color: colors.gold }]}>{c}</Text>
              </Pressable>
            ))}
          </View>

          {/* Size */}
          <View style={styles.sizeHead}>
            <Text style={fonts.caption}>SELECT SIZE</Text>
            <Text style={[fonts.bodyDim, { color: colors.gold }]}>Size guide</Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {product.sizes.map((s) => (
              <Pressable
                key={s}
                testID={`size-${s}`}
                onPress={() => setSize(s)}
                style={[styles.sizeBtn, size === s && styles.sizeBtnActive]}
              >
                <Text style={[styles.sizeTxt, size === s && { color: "#000" }]}>{s}</Text>
              </Pressable>
            ))}
          </View>

          {/* Reviews */}
          <Text style={[fonts.caption, { marginTop: 36, marginBottom: 14 }]}>REVIEWS</Text>
          {REVIEWS.map((r, i) => (
            <View key={i} style={styles.review}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={[fonts.body, { fontFamily: "Manrope_600SemiBold" }]}>{r.name}</Text>
                <View style={{ flexDirection: "row", gap: 2 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Ionicons
                      key={n}
                      name={n <= r.rating ? "star" : "star-outline"}
                      size={12}
                      color={colors.gold}
                    />
                  ))}
                </View>
              </View>
              <Text style={[fonts.bodyDim, { marginTop: 6 }]}>{r.body}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={[styles.cta, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          testID="add-to-cart"
          onPress={() => handleAdd(false)}
          style={[styles.ctaBtn, styles.ctaSecondary]}
        >
          <Ionicons name="bag-add-outline" size={18} color="#fff" />
          <Text style={[fonts.button, { color: "#fff" }]}>Add to Bag</Text>
        </Pressable>
        <Pressable
          testID="buy-now"
          onPress={() => handleAdd(true)}
          style={[styles.ctaBtn, styles.ctaPrimary]}
        >
          <Text style={[fonts.button, { color: "#000" }]}>Buy Now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  topBar: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 8,
    alignItems: "flex-start",
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  imgDots: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    gap: 5,
    justifyContent: "center",
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.45)" },
  body: { padding: 24 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 10 },
  price: { color: colors.text, fontFamily: "Outfit_700Bold", fontSize: 24 },
  strike: { color: colors.textMuted, textDecorationLine: "line-through", fontFamily: "Manrope_400Regular", fontSize: 16 },
  rating: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: "auto" },
  ratingTxt: { color: colors.text, fontFamily: "Manrope_500Medium", fontSize: 13 },
  colorChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
  },
  colorChipActive: { borderColor: colors.gold },
  colorTxt: { color: colors.textDim, fontFamily: "Manrope_500Medium", fontSize: 13 },
  sizeHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: 12,
    alignItems: "center",
  },
  sizeBtn: {
    minWidth: 56,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 2,
    paddingHorizontal: 12,
  },
  sizeBtnActive: { backgroundColor: colors.text, borderColor: colors.text },
  sizeTxt: { color: colors.text, fontFamily: "Outfit_600SemiBold", fontSize: 14 },
  review: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cta: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingTop: 14,
    gap: 10,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  ctaBtn: {
    flex: 1,
    height: 54,
    borderRadius: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaPrimary: { backgroundColor: colors.text },
  ctaSecondary: { borderWidth: 1, borderColor: colors.borderMid },
});
