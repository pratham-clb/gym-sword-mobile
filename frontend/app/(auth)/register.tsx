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

export default function Register() {
  const router = useRouter();
  const register = useAuth((s) => s.register);
  const { show } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErr(null);
    if (!name.trim() || !email.trim() || password.length < 6) {
      setErr("Please complete all fields (password 6+ chars)");
      return;
    }
    try {
      setLoading(true);
      await register(name.trim(), email.trim().toLowerCase(), password);
      show("Welcome to GymSword");
      router.replace("/(tabs)");
    } catch (e: any) {
      setErr(e?.message || "Registration failed");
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
            <Text style={fonts.captionGold}>JOIN THE MOVEMENT</Text>
            <Text style={[fonts.h1, { marginTop: 12 }]}>Create{"\n"}account.</Text>
            <Text style={[fonts.bodyDim, { marginTop: 12 }]}>
              Start your premium GymSword experience.
            </Text>
          </View>

          <Input testID="reg-name" label="Full Name" value={name} onChangeText={setName} placeholder="Alex Carter" />
          <Input
            testID="reg-email"
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
          />
          <Input
            testID="reg-password"
            label="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
          />

          {err ? <Text style={styles.err}>{err}</Text> : null}

          <Button testID="reg-submit" label="Create Account" loading={loading} onPress={submit} />

          <View style={styles.footer}>
            <Text style={fonts.bodyDim}>Already a member?</Text>
            <Link href="/(auth)/login" asChild>
              <Pressable testID="go-login">
                <Text style={styles.linkBold}>Sign in</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 24, paddingTop: 40, flexGrow: 1 },
  err: { color: colors.error, fontFamily: "Manrope_500Medium", fontSize: 13, marginBottom: 12 },
  footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 32 },
  linkBold: { color: colors.gold, fontFamily: "Manrope_600SemiBold", fontSize: 14 },
});
