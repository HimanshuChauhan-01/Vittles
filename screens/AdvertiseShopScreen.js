import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createAdvertisingLead } from "../api";
import CustomHeader from "../components/CustomHeader";
import { useTheme } from "../contexts/ThemeContext";

const EMPTY_FORM = {
  shopName: "",
  ownerName: "",
  email: "",
  phone: "",
  city: "",
  message: "",
};

function Field({ label, value, onChangeText, placeholder, multiline = false, keyboardType = "default", colors }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: colors.border,
            backgroundColor: colors.card,
          },
          multiline && styles.textArea,
        ]}
      />
    </View>
  );
}

export default function AdvertiseShopScreen({ navigation }) {
  const { colors } = useTheme();
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!form.shopName.trim() || !form.ownerName.trim() || !form.email.trim() || !form.phone.trim()) {
      Alert.alert("Missing details", "Please fill shop name, owner name, email, and phone.");
      return;
    }

    try {
      setSubmitting(true);
      await createAdvertisingLead({
        shopName: form.shopName.trim(),
        ownerName: form.ownerName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        message: form.message.trim(),
      });
      setForm(EMPTY_FORM);
      Alert.alert(
        "Request submitted",
        "Your advertising request has been sent to the Vittles team. We’ll contact you soon."
      );
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        "Unable to submit",
        error?.response?.data?.message || "Please try again in a moment."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <CustomHeader title="Advertise Your Shop" />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
            <View style={[styles.heroIcon, { backgroundColor: colors.primary + "15" }]}>
              <Ionicons name="megaphone-outline" size={26} color={colors.primary} />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>Promote your shop on Vittles</Text>
            <Text style={[styles.heroText, { color: colors.textSecondary }]}>
              Send your shop details and our team can contact you about advertising placements, featured listings, and promotional campaigns.
            </Text>
          </View>

          <Field label="Shop Name" value={form.shopName} onChangeText={(v) => setForm((c) => ({ ...c, shopName: v }))} placeholder="Cafe Delight" colors={colors} />
          <Field label="Owner Name" value={form.ownerName} onChangeText={(v) => setForm((c) => ({ ...c, ownerName: v }))} placeholder="Riya Sharma" colors={colors} />
          <Field label="Email" value={form.email} onChangeText={(v) => setForm((c) => ({ ...c, email: v }))} placeholder="owner@example.com" keyboardType="email-address" colors={colors} />
          <Field label="Phone" value={form.phone} onChangeText={(v) => setForm((c) => ({ ...c, phone: v }))} placeholder="+91 98xxxxxx12" keyboardType="phone-pad" colors={colors} />
          <Field label="City" value={form.city} onChangeText={(v) => setForm((c) => ({ ...c, city: v }))} placeholder="Lucknow" colors={colors} />
          <Field label="Message" value={form.message} onChangeText={(v) => setForm((c) => ({ ...c, message: v }))} placeholder="Tell us about your shop and the kind of promotion you want." multiline colors={colors} />

          <TouchableOpacity style={[styles.submitButton, { backgroundColor: colors.primary }]} onPress={handleSubmit} disabled={submitting}>
            <Text style={styles.submitButtonText}>{submitting ? "Submitting..." : "Submit Advertising Request"}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    marginBottom: 18,
  },
  heroIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 22,
    fontFamily: "Outfit_700Bold",
    marginBottom: 8,
  },
  heroText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Outfit_400Regular",
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontFamily: "Outfit_600SemiBold",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Outfit_400Regular",
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  submitButton: {
    marginTop: 8,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
  },
});
