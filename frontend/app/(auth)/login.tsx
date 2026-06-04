import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import Input from "@/src/components/Input";
import Button from "@/src/components/Button";
import { colors, fonts } from "@/src/theme";
import { useAuth } from "@/src/store";
import { useToast } from "@/src/components/Toast";

export default function Login() {
  const router = useRouter();
  const login = useAuth((s) => s.login);
  const { show } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErr(null);
    if (!email.trim() || !password) {
      setErr("Please enter your email and password");
      return;
    }
    try {
      setLoading(true);
      await login(email.trim().toLowerCase(), password);
      show("Welcome back");
      router.replace("/(tabs)");
    } catch (e: any) {
      setErr(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ marginBottom: 40 }}>
            <Text style={fonts.captionGold}>SIGN IN</Text>
            <Text style={[fonts.h1, { marginTop: 12 }]}>Welcome{"\n"}back.</Text>
            <Text style={[fonts.bodyDim, { marginTop: 12 }]}>
              Continue your journey with GymSword.
            </Text>
          </View>

          <Input
            testID="login-email"
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
          />
          <Input
            testID="login-password"
            label="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
          />

          <Pressable
            testID="forgot-password-link"
            onPress={() => router.push("/(auth)/forgot-password")}
            style={{ alignSelf: "flex-end", marginBottom: 28 }}
          >
            <Text style={[fonts.bodyDim, { color: colors.gold }]}>Forgot password?</Text>
          </Pressable>

          {err ? <Text style={styles.err}>{err}</Text> : null}

          <Button
            testID="login-submit"
            label="Sign In"
            loading={loading}
            onPress={submit}
          />

          <View style={styles.footer}>
            <Text style={fonts.bodyDim}>Don't have an account?</Text>
            <Link href="/(auth)/register" asChild>
              <Pressable testID="go-register">
                <Text style={styles.linkBold}>Create account</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 24, paddingTop: 60, flexGrow: 1 },
  err: {
    color: colors.error,
    fontFamily: "Manrope_500Medium",
    fontSize: 13,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 32,
  },
  linkBold: {
    color: colors.gold,
    fontFamily: "Manrope_600SemiBold",
    fontSize: 14,
  },
});
