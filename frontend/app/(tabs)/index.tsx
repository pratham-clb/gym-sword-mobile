import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, fonts } from "@/src/theme";
import { api, Product } from "@/src/api/client";
import ProductCard from "@/src/components/ProductCard";
import { useAuth, useProductCache } from "@/src/store";

const { width } = Dimensions.get("window");
const HERO_H = 480;

const HERO_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1609377375724-8fadc82cd50e?w=1400",
    overline: "FW26 COLLECTION",
    title: "Obsidian.\nRedefined.",
    cta: "Shop Collection",
  },
  {
    image: "https://images.unsplash.com/photo-1776152615222-919857a3e6b1?w=1400",
    overline: "NEW ARRIVALS",
    title: "Sculpt\nSeries.",
    cta: "Discover",
  },
  {
    image: "https://images.unsplash.com/photo-1604263710021-2ac5cd439907?w=1400",
    overline: "LIMITED EDITION",
    title: "Gold\nDrop.",
    cta: "Reserve Yours",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const setMany = useProductCache((s) => s.setMany);
  const [heroIdx, setHeroIdx] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ key: string; name: string; image: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const heroRef = useRef<ScrollView>(null);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([api.products(), api.categories()]);
      setProducts(p);
      setCategories(c);
      setMany(p);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [setMany]);

  useEffect(() => {
    load();
  }, [load]);

  // Auto-rotate hero
  useEffect(() => {
    const t = setInterval(() => {
      const next = (heroIdx + 1) % HERO_SLIDES.length;
      heroRef.current?.scrollTo({ x: next * width, animated: true });
      setHeroIdx(next);
    }, 4500);
    return () => clearInterval(t);
  }, [heroIdx]);

  const newArrivals = products.filter((p) => p.is_new);
  const trending = products.filter((p) => p.is_trending);
  const bestsellers = products.filter((p) => p.is_bestseller);
  const limited = products.filter((p) => p.is_limited);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        testID="home-scroll"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.gold}
          />
        }
      >
        {/* Hero Carousel */}
        <View style={{ height: HERO_H }}>
          <ScrollView
            ref={heroRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) =>
              setHeroIdx(Math.round(e.nativeEvent.contentOffset.x / width))
            }
          >
            {HERO_SLIDES.map((s, i) => (
              <View key={i} style={{ width, height: HERO_H }}>
                <Image source={{ uri: s.image }} style={styles.heroImg} />
                <LinearGradient
                  colors={["rgba(0,0,0,0.55)", "transparent", "rgba(0,0,0,0.85)"]}
                  locations={[0, 0.45, 1]}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
            ))}
          </ScrollView>

          <SafeAreaView style={styles.heroOverlay} edges={["top"]} pointerEvents="box-none">
            <View style={styles.heroTop}>
              <Text style={styles.brand}>GYMSWORD</Text>
              <View style={{ flexDirection: "row", gap: 18 }}>
                <Pressable
                  testID="header-search"
                  onPress={() => router.push("/(tabs)/shop")}
                  hitSlop={10}
                >
                  <Ionicons name="search" size={22} color="#fff" />
                </Pressable>
                <Pressable
                  testID="header-notifications"
                  onPress={() => router.push("/notifications")}
                  hitSlop={10}
                >
                  <Ionicons name="notifications-outline" size={22} color="#fff" />
                </Pressable>
              </View>
            </View>

            <View style={styles.heroContent}>
              <Text style={[fonts.captionGold, { marginBottom: 12 }]}>
                {HERO_SLIDES[heroIdx].overline}
              </Text>
              <Text style={styles.heroTitle}>{HERO_SLIDES[heroIdx].title}</Text>
              <Pressable
                testID="hero-cta"
                onPress={() => router.push("/(tabs)/shop")}
                style={styles.heroBtn}
              >
                <Text style={styles.heroBtnText}>{HERO_SLIDES[heroIdx].cta}</Text>
                <Ionicons name="arrow-forward" size={16} color="#000" />
              </Pressable>

              <View style={styles.heroDots}>
                {HERO_SLIDES.map((_, i) => (
                  <View
                    key={i}
                    style={[styles.dot, i === heroIdx && { backgroundColor: colors.gold, width: 20 }]}
                  />
                ))}
              </View>
            </View>
          </SafeAreaView>
        </View>

        {/* Greeting */}
        <View style={styles.greeting}>
          <Text style={fonts.captionGold}>HELLO {user?.name?.split(" ")[0]?.toUpperCase()}</Text>
          <Text style={[fonts.h3, { marginTop: 6 }]}>What's calling you today?</Text>
        </View>

        {/* Categories */}
        <View style={{ marginTop: 8 }}>
          <FlatList
            horizontal
            data={categories}
            keyExtractor={(c) => c.key}
            contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <Pressable
                testID={`category-${item.key}`}
                onPress={() => router.push({ pathname: "/(tabs)/shop", params: { category: item.key } })}
                style={styles.catCard}
              >
                <Image source={{ uri: item.image }} style={styles.catImg} />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.8)"]}
                  style={StyleSheet.absoluteFillObject}
                />
                <View style={styles.catLabel}>
                  <Text style={styles.catText}>{item.name.toUpperCase()}</Text>
                  <View style={styles.catUnderline} />
                </View>
              </Pressable>
            )}
          />
        </View>

        {/* New Arrivals */}
        <Section
          title="New Arrivals"
          overline="JUST DROPPED"
          onSeeAll={() => router.push({ pathname: "/(tabs)/shop", params: { tag: "new" } })}
          products={newArrivals}
        />

        {/* Limited Edition */}
        <Section
          title="Limited Edition"
          overline="ONLY A FEW LEFT"
          onSeeAll={() => router.push({ pathname: "/(tabs)/shop", params: { tag: "limited" } })}
          products={limited}
          dark
        />

        {/* Trending */}
        <Section
          title="Trending Now"
          overline="WORN BY MANY"
          onSeeAll={() => router.push({ pathname: "/(tabs)/shop", params: { tag: "trending" } })}
          products={trending}
        />

        {/* Best Sellers */}
        <Section
          title="Best Sellers"
          overline="ALL-TIME FAVOURITES"
          onSeeAll={() => router.push({ pathname: "/(tabs)/shop", params: { tag: "bestseller" } })}
          products={bestsellers}
        />

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>GYMSWORD</Text>
          <Text style={styles.footerSub}>FORGED FOR THE FEW.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Section({
  title,
  overline,
  products,
  onSeeAll,
  dark,
}: {
  title: string;
  overline: string;
  products: Product[];
  onSeeAll: () => void;
  dark?: boolean;
}) {
  if (!products.length) return null;
  return (
    <View style={[styles.section, dark && { backgroundColor: colors.bg2, paddingVertical: 32, marginVertical: 8 }]}>
      <View style={styles.sectionHead}>
        <View style={{ flex: 1 }}>
          <Text style={fonts.captionGold}>{overline}</Text>
          <Text style={[fonts.h2, { marginTop: 6 }]}>{title}</Text>
        </View>
        <Pressable onPress={onSeeAll} hitSlop={10}>
          <Text style={styles.seeAll}>See all →</Text>
        </Pressable>
      </View>
      <FlatList
        horizontal
        data={products}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 14 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => <ProductCard product={item} width={(width - 48 - 14) / 2} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  heroImg: { width, height: HERO_H, resizeMode: "cover" },
  heroOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: "space-between" },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  brand: {
    color: "#fff",
    fontFamily: "Outfit_700Bold",
    fontSize: 14,
    letterSpacing: 5,
  },
  heroContent: { paddingHorizontal: 24, paddingBottom: 32 },
  heroTitle: {
    color: "#fff",
    fontFamily: "Outfit_700Bold",
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: -2,
    marginBottom: 24,
  },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 2,
  },
  heroBtnText: {
    color: "#000",
    fontFamily: "Outfit_600SemiBold",
    fontSize: 13,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  heroDots: { flexDirection: "row", gap: 6, marginTop: 24 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.4)" },
  greeting: { padding: 24, paddingBottom: 12 },
  catCard: {
    width: 140,
    height: 180,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: colors.bg2,
  },
  catImg: { width: "100%", height: "100%", resizeMode: "cover" },
  catLabel: { position: "absolute", bottom: 16, left: 14, right: 14 },
  catText: { color: "#fff", fontFamily: "Outfit_600SemiBold", fontSize: 14, letterSpacing: 1.5 },
  catUnderline: { width: 24, height: 2, backgroundColor: colors.gold, marginTop: 6 },
  section: { paddingTop: 32 },
  sectionHead: { flexDirection: "row", paddingHorizontal: 24, alignItems: "flex-end", marginBottom: 18 },
  seeAll: { color: colors.gold, fontFamily: "Manrope_600SemiBold", fontSize: 13 },
  footer: { alignItems: "center", paddingVertical: 48 },
  footerBrand: { color: colors.text, fontFamily: "Outfit_700Bold", fontSize: 28, letterSpacing: 8 },
  footerSub: { color: colors.gold, fontFamily: "Manrope_500Medium", fontSize: 10, letterSpacing: 4, marginTop: 8 },
});
