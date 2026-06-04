import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { colors, fonts } from "@/src/theme";
import Button from "@/src/components/Button";
import { storage } from "@/src/utils/storage";

const { width } = Dimensions.get("window");

const SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1609377375724-8fadc82cd50e?w=1200",
    overline: "WELCOME",
    title: "Welcome to GymSword",
    body: "Premium activewear engineered for those who demand more from every rep.",
  },
  {
    image: "https://images.unsplash.com/photo-1776152615222-919857a3e6b1?w=1200",
    overline: "CRAFT",
    title: "Premium Activewear",
    body: "Apple-level minimalism meets uncompromising fabric. Made to last beyond seasons.",
  },
  {
    image: "https://images.unsplash.com/photo-1604263710021-2ac5cd439907?w=1200",
    overline: "JOIN",
    title: "Join the Movement",
    body: "Limited drops. Loyalty rewards. A community redefining what fitness fashion can be.",
  },
];

export default function Onboarding() {
  const [idx, setIdx] = useState(0);
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);

  const finish = async () => {
    await storage.setItem("gs_onboarded", true);
    router.replace("/(auth)/login");
  };

  const next = () => {
    if (idx < SLIDES.length - 1) {
      scrollRef.current?.scrollTo({ x: (idx + 1) * width, animated: true });
      setIdx(idx + 1);
    } else {
      finish();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} testID="onboarding-screen">
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setIdx(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {SLIDES.map((s, i) => (
          <View key={i} style={{ width, flex: 1 }}>
            <Image source={{ uri: s.image }} style={styles.image} />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.4)", "#050505"]}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
        ))}
      </ScrollView>

      <SafeAreaView style={styles.overlay} edges={["top", "bottom"]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Text style={styles.brand}>GYMSWORD</Text>
          <Pressable onPress={finish} hitSlop={10} testID="onboarding-skip">
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.bottom}>
          <Text style={fonts.captionGold}>{SLIDES[idx].overline}</Text>
          <Text style={[fonts.h1, { marginTop: 12 }]}>{SLIDES[idx].title}</Text>
          <Text style={[fonts.bodyDim, { marginTop: 12, marginBottom: 28 }]}>{SLIDES[idx].body}</Text>

          <View style={styles.dots}>
            {SLIDES.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === idx ? { width: 24, backgroundColor: colors.gold } : null,
                ]}
              />
            ))}
          </View>

          <Button
            testID="onboarding-next"
            label={idx === SLIDES.length - 1 ? "Get Started" : "Continue"}
            onPress={next}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width, height: "100%", resizeMode: "cover" },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: "space-between" },
  topRow: {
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
    letterSpacing: 4,
  },
  skip: { ...fonts.body, color: colors.textDim, fontFamily: "Manrope_500Medium" },
  bottom: { paddingHorizontal: 24, paddingBottom: 24 },
  dots: { flexDirection: "row", gap: 6, marginBottom: 24 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.borderMid },
});
