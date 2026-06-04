import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import { api, Product } from "@/src/api/client";
import ProductCard from "@/src/components/ProductCard";
import { useProductCache } from "@/src/store";

const { width } = Dimensions.get("window");
const COL_GAP = 14;
const CARD_W = (width - 24 * 2 - COL_GAP) / 2;

const CATS = [
  { key: "all", label: "All" },
  { key: "joggers", label: "Joggers" },
  { key: "leggings", label: "Leggings" },
  { key: "tshirts", label: "T-Shirts" },
];

const TAGS = [
  { key: "", label: "Featured" },
  { key: "new", label: "New" },
  { key: "trending", label: "Trending" },
  { key: "bestseller", label: "Best Sellers" },
  { key: "limited", label: "Limited" },
];

const SORT_OPTIONS = [
  { key: "", label: "Featured" },
  { key: "price_asc", label: "Price: Low to High" },
  { key: "price_desc", label: "Price: High to Low" },
  { key: "rating", label: "Top Rated" },
];

export default function ShopScreen() {
  const params = useLocalSearchParams<{ category?: string; tag?: string }>();
  const insets = useSafeAreaInsets();
  const setMany = useProductCache((s) => s.setMany);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>((params.category as string) || "all");
  const [tag, setTag] = useState<string>((params.tag as string) || "");
  const [sort, setSort] = useState<string>("");
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    if (params.category) setCategory(params.category as string);
    if (params.tag !== undefined) setTag((params.tag as string) || "");
  }, [params.category, params.tag]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.products({
        category,
        tag: tag || undefined,
        sort: sort || undefined,
        search: search || undefined,
      });
      setProducts(data);
      setMany(data);
    } finally {
      setLoading(false);
    }
  }, [category, tag, sort, search, setMany]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const sortLabel = useMemo(
    () => SORT_OPTIONS.find((s) => s.key === sort)?.label || "Featured",
    [sort]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.header}>
        <Text style={fonts.captionGold}>COLLECTION</Text>
        <Text style={[fonts.h1, { marginTop: 6 }]}>Shop</Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          testID="shop-search"
          value={search}
          onChangeText={setSearch}
          placeholder="Search activewear"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
        {search ? (
          <Pressable onPress={() => setSearch("")} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        style={{ height: 56, flexGrow: 0 }}
      >
        {CATS.map((c) => {
          const active = category === c.key;
          return (
            <Pressable
              key={c.key}
              testID={`cat-chip-${c.key}`}
              onPress={() => setCategory(c.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, active && { color: colors.gold }]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Tag chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        style={{ height: 50, flexGrow: 0 }}
      >
        {TAGS.map((t) => {
          const active = tag === t.key;
          return (
            <Pressable
              key={t.key || "featured"}
              testID={`tag-chip-${t.key || "featured"}`}
              onPress={() => setTag(t.key)}
              style={[styles.chipSmall, active && { backgroundColor: colors.text }]}
            >
              <Text style={[styles.chipTxtSmall, active && { color: "#000" }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sort */}
      <View style={styles.sortRow}>
        <Text style={fonts.bodyDim}>{products.length} products</Text>
        <Pressable
          testID="open-sort"
          onPress={() => setSortOpen(true)}
          style={styles.sortBtn}
        >
          <Ionicons name="swap-vertical" size={14} color={colors.text} />
          <Text style={styles.sortLabel}>{sortLabel}</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={colors.gold} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="search" size={32} color={colors.textMuted} />
          <Text style={[fonts.body, { marginTop: 12 }]}>No products found</Text>
          <Text style={[fonts.bodyDim, { marginTop: 4 }]}>Try a different filter</Text>
        </View>
      ) : (
        <FlatList
          testID="shop-grid"
          data={products}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: insets.bottom + 80 }}
          columnWrapperStyle={{ gap: COL_GAP }}
          renderItem={({ item }) => <ProductCard product={item} width={CARD_W} />}
        />
      )}

      <Modal
        visible={sortOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSortOpen(false)}
      >
        <Pressable style={styles.modalBg} onPress={() => setSortOpen(false)}>
          <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={[fonts.h3, { marginBottom: 16 }]}>Sort by</Text>
            {SORT_OPTIONS.map((o) => (
              <Pressable
                key={o.key || "feat"}
                testID={`sort-${o.key || "featured"}`}
                onPress={() => {
                  setSort(o.key);
                  setSortOpen(false);
                }}
                style={styles.sortItem}
              >
                <Text style={[fonts.body, sort === o.key && { color: colors.gold }]}>{o.label}</Text>
                {sort === o.key ? <Ionicons name="checkmark" size={20} color={colors.gold} /> : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.bg2,
    marginHorizontal: 24,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 4,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: "Manrope_400Regular",
    fontSize: 15,
  },
  chipsRow: {
    paddingHorizontal: 24,
    gap: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  chip: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  chipActive: { borderColor: colors.gold },
  chipTxt: { color: colors.textDim, fontFamily: "Manrope_500Medium", fontSize: 13 },
  chipSmall: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.bg2,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  chipTxtSmall: { color: colors.textDim, fontFamily: "Manrope_500Medium", fontSize: 12 },
  sortRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  sortBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  sortLabel: { color: colors.text, fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.bg2,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderMid,
    alignSelf: "center",
    marginBottom: 18,
  },
  sortItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
