import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Input from "@/src/components/Input";
import Button from "@/src/components/Button";
import { colors, fonts } from "@/src/theme";
import { api } from "@/src/api/client";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await api.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} testID="forgot-back" hitSlop={10} style={{ marginBottom: 24 }}>
            <Ionicons name="chevron-back" size={26} color={colors.text} />
          </Pressable>

          <Text style={fonts.captionGold}>RESET</Text>
          <Text style={[fonts.h1, { marginTop: 12 }]}>Forgot{"\n"}password?</Text>
          <Text style={[fonts.bodyDim, { marginTop: 12, marginBottom: 40 }]}>
            Enter your email and we'll send instructions to reset your password.
          </Text>

          {sent ? (
            <View style={styles.success}>
              <Ionicons name="checkmark-circle" size={22} color={colors.gold} />
              <Text style={[fonts.body, { flex: 1 }]}>
                If that email exists, reset instructions are on the way.
              </Text>
            </View>
          ) : (
            <>
              <Input
                testID="forgot-email"
                label="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="you@example.com"
              />
              <Button testID="forgot-submit" label="Send Reset Link" onPress={submit} loading={loading} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 24, paddingTop: 24, flexGrow: 1 },
  success: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    padding: 16,
    backgroundColor: colors.bg2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
