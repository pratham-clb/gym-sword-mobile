import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import { api } from "@/src/api/client";
import Button from "@/src/components/Button";

export default function Orders() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      api
        .orders()
        .then(setOrders)
        .finally(() => setLoading(false));
    }, [])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[fonts.h4, { flex: 1, textAlign: "center" }]}>My Orders</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={42} color={colors.textMuted} />
          <Text style={[fonts.h3, { marginTop: 16 }]}>No orders yet</Text>
          <Text style={[fonts.bodyDim, { marginTop: 6 }]}>Start your first GymSword journey.</Text>
          <View style={{ marginTop: 28, width: "70%" }}>
            <Button label="Start Shopping" onPress={() => router.replace("/(tabs)/shop")} />
          </View>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: 24 }}
          ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
          renderItem={({ item }) => (
            <Pressable
              testID={`order-${item.id}`}
              onPress={() => router.push(`/orders/${item.id}`)}
              style={styles.card}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
                <Text style={fonts.caption}>
                  ORDER #{(item.id as string).slice(0, 8).toUpperCase()}
                </Text>
                <Text style={[fonts.caption, { color: colors.gold }]}>{item.status?.toUpperCase()}</Text>
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {item.items.slice(0, 4).map((p: any, i: number) => (
                  <Image key={i} source={{ uri: p.image }} style={styles.thumb} />
                ))}
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
                <Text style={fonts.bodyDim}>
                  {item.items.length} item{item.items.length > 1 ? "s" : ""}
                </Text>
                <Text style={[fonts.body, { fontFamily: "Outfit_600SemiBold" }]}>
                  ₹{item.total.toLocaleString("en-IN")}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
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
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 48 },
  card: {
    backgroundColor: colors.bg2,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 52, height: 64, borderRadius: 4, backgroundColor: colors.bg3 },
});
