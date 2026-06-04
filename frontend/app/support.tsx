import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "@/src/theme";
import Input from "@/src/components/Input";
import Button from "@/src/components/Button";
import { useToast } from "@/src/components/Toast";

const FAQ = [
  { q: "How long does delivery take?", a: "Standard 3–5 working days within India. Premium drops ship within 24h." },
  { q: "What's your return policy?", a: "Easy 7-day returns on all unworn items with original tags." },
  { q: "Do you ship internationally?", a: "Coming soon. Join the waitlist via marketing notifications." },
  { q: "How does the size guide work?", a: "Tap 'Size guide' on any product. Designed for athletic and sculpt fits." },
];

export default function Support() {
  const router = useRouter();
  const { show } = useToast();
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const openWhatsApp = async () => {
    const url = "https://wa.me/919999999999?text=Hi%20GymSword%20support";
    try {
      await Linking.openURL(url);
    } catch {
      show("Unable to open WhatsApp");
    }
  };

  const submit = () => {
    if (!name || !subject || !message) {
      show("Please complete the form");
      return;
    }
    show("Thank you. Our concierge will respond within 24h.");
    setName("");
    setSubject("");
    setMessage("");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[fonts.h4, { flex: 1, textAlign: "center" }]}>Support</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }}>
          <Text style={fonts.captionGold}>WE'RE HERE</Text>
          <Text style={[fonts.h2, { marginTop: 6 }]}>Concierge support.</Text>

          <Pressable testID="whatsapp-btn" onPress={openWhatsApp} style={styles.whatsapp}>
            <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
            <View style={{ flex: 1 }}>
              <Text style={fonts.body}>Chat on WhatsApp</Text>
              <Text style={[fonts.bodyDim, { fontSize: 12 }]}>Usually replies in minutes</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <Text style={[fonts.caption, { marginTop: 28, marginBottom: 14 }]}>SEND US A MESSAGE</Text>
          <Input testID="sup-name" label="Name" value={name} onChangeText={setName} placeholder="Your name" />
          <Input testID="sup-subject" label="Subject" value={subject} onChangeText={setSubject} placeholder="How can we help?" />
          <Input
            testID="sup-message"
            label="Message"
            value={message}
            onChangeText={setMessage}
            placeholder="Type your message..."
            multiline
            style={{ minHeight: 80, textAlignVertical: "top" }}
          />
          <Button testID="sup-submit" label="Send Message" onPress={submit} />

          <Text style={[fonts.caption, { marginTop: 36, marginBottom: 14 }]}>FAQ</Text>
          {FAQ.map((f, i) => (
            <Pressable
              key={i}
              testID={`faq-${i}`}
              onPress={() => setOpenIdx(openIdx === i ? null : i)}
              style={styles.faq}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Text style={[fonts.body, { flex: 1, fontFamily: "Manrope_600SemiBold" }]}>{f.q}</Text>
                <Ionicons
                  name={openIdx === i ? "remove" : "add"}
                  size={20}
                  color={colors.gold}
                />
              </View>
              {openIdx === i ? <Text style={[fonts.bodyDim, { marginTop: 10 }]}>{f.a}</Text> : null}
            </Pressable>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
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
  whatsapp: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: colors.bg2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 18,
  },
  faq: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
