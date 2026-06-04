import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import { api, Product } from "@/src/api/client";
import ProductCard from "@/src/components/ProductCard";
import { useWishlist, useProductCache } from "@/src/store";
import Button from "@/src/components/Button";

const { width } = Dimensions.get("window");
const CARD_W = (width - 24 * 2 - 14) / 2;

export default function Wishlist() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const ids = useWishlist((s) => s.ids);
  const load = useWishlist((s) => s.load);
  const cache = useProductCache((s) => s.byId);
  const setMany = useProductCache((s) => s.setMany);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!ids.length) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const missing = ids.filter((id) => !cache[id]);
      const fetched = await Promise.all(missing.map((id) => api.product(id).catch(() => null)));
      const valid = fetched.filter(Boolean) as Product[];
      if (valid.length) setMany(valid);
      const all = ids.map((id) => cache[id] || valid.find((p) => p.id === id)).filter(Boolean) as Product[];
      setProducts(all);
    } finally {
      setLoading(false);
    }
  }, [ids, cache, setMany]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.header}>
        <Text style={fonts.captionGold}>SAVED</Text>
        <Text style={[fonts.h1, { marginTop: 6 }]}>Wishlist</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={42} color={colors.textMuted} />
          <Text style={[fonts.h3, { marginTop: 16 }]}>No saved items yet</Text>
          <Text style={[fonts.bodyDim, { marginTop: 6, textAlign: "center" }]}>
            Tap the heart on any product to save it for later.
          </Text>
          <View style={{ marginTop: 28, width: "70%" }}>
            <Button label="Browse Collection" onPress={() => router.push("/(tabs)/shop")} />
          </View>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 14 }}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: insets.bottom + 80,
          }}
          renderItem={({ item }) => <ProductCard product={item} width={CARD_W} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingVertical: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 48 },
});
