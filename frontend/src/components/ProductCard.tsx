import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors, fonts, radii } from "@/src/theme";
import { Product } from "@/src/api/client";
import { useWishlist } from "@/src/store";

type Props = { product: Product; width?: number; testID?: string };

export default function ProductCard({ product, width, testID }: Props) {
  const router = useRouter();
  const wished = useWishlist((s) => s.ids.includes(product.id));
  const toggle = useWishlist((s) => s.toggle);

  return (
    <Pressable
      testID={testID || `product-card-${product.id}`}
      onPress={() => router.push(`/product/${product.id}`)}
      style={[styles.card, width ? { width } : null]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.images[0] }} style={styles.image} />
        {product.tag ? (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{product.tag}</Text>
          </View>
        ) : null}
        <Pressable
          hitSlop={10}
          testID={`wishlist-toggle-${product.id}`}
          onPress={(e) => {
            e.stopPropagation();
            toggle(product.id);
          }}
          style={styles.heart}
        >
          <Ionicons
            name={wished ? "heart" : "heart-outline"}
            size={20}
            color={wished ? colors.gold : "#fff"}
          />
        </Pressable>
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {product.name}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
        <Text style={styles.price}>₹{product.price.toLocaleString("en-IN")}</Text>
        {product.original_price ? (
          <Text style={styles.strike}>₹{product.original_price.toLocaleString("en-IN")}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 24 },
  imageWrap: {
    aspectRatio: 0.78,
    backgroundColor: colors.bg2,
    borderRadius: radii.sm,
    overflow: "hidden",
    position: "relative",
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  tag: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
  },
  tagText: {
    color: colors.gold,
    fontFamily: "Manrope_600SemiBold",
    fontSize: 9,
    letterSpacing: 1.5,
  },
  heart: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    ...fonts.body,
    marginTop: 12,
    fontFamily: "Manrope_500Medium",
  },
  price: {
    color: colors.text,
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
  },
  strike: {
    color: colors.textMuted,
    fontFamily: "Manrope_400Regular",
    fontSize: 13,
    textDecorationLine: "line-through",
  },
});
