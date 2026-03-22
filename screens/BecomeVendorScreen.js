import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { createVendor, getInstitutions } from "../api";
import { useAuth } from "../contexts/AuthContext";

const COLORS = {
  primary: "#1A237E",
  primaryLight: "#3949AB",
  accent: "#F59E0B",
  bg: "#F4F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  success: "#16A34A",
};

function Field({ label, value, onChangeText, placeholder, keyboardType, multiline = false, icon }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, multiline && styles.inputWrapMultiline]}>
        <Ionicons
          name={icon}
          size={18}
          color={COLORS.primaryLight}
          style={styles.inputIcon}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
      </View>
    </View>
  );
}

export default function BecomeVendorScreen({ navigation }) {
  const { user, currentVendor, vendorApplicationStatus, refreshCurrentVendor } = useAuth();
  const [institutions, setInstitutions] = useState([]);
  const [institutionModalVisible, setInstitutionModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    contactNumber: "",
    university: "",
    cuisine: "",
    vendorEmail: user?.email || "",
  });

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  useEffect(() => {
    const loadInstitutions = async () => {
      try {
        const data = await getInstitutions();
        setInstitutions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("Failed to load institutions:", error);
      }
    };

    loadInstitutions();
  }, []);

  function validate() {
    if (!form.name.trim()) {
      Alert.alert("Missing restaurant name", "Please enter your restaurant or brand name.");
      return false;
    }
    if (!form.contactNumber.trim()) {
      Alert.alert("Missing phone", "Please enter a contact number.");
      return false;
    }
    if (!form.university.trim()) {
      Alert.alert("Missing institution", "Please choose the college or university you serve.");
      return false;
    }
    if (!form.vendorEmail.trim()) {
      Alert.alert("Missing email", "Please enter a vendor email address.");
      return false;
    }
    return true;
  }

  async function handleSubmit() {
    if (!validate()) return;

    setSaving(true);
    try {
      await createVendor({
        name: form.name.trim(),
        contactNumber: form.contactNumber.trim(),
        university: form.university.trim(),
        cuisine: form.cuisine.trim(),
        vendorEmail: form.vendorEmail.trim().toLowerCase(),
      });

      await refreshCurrentVendor();

      Alert.alert(
        "Application submitted",
        "Your partner application is now pending admin approval.",
        [{ text: "Done", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Could not create vendor account.";
      Alert.alert("Signup failed", message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.header}>
        <LinearGradient
          colors={[COLORS.primaryLight, COLORS.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Become a Partner</Text>
          <Text style={styles.headerSub}>Launch your food business inside Vittles.</Text>
        </LinearGradient>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Ionicons name="rocket-outline" size={16} color={COLORS.accent} />
            <Text style={styles.heroBadgeText}>Entrepreneur Mode</Text>
          </View>
          <Text style={styles.heroTitle}>Set up your storefront</Text>
          <Text style={styles.heroText}>
            Create your vendor profile once, then manage menu items, orders, and earnings from your dashboard.
          </Text>
        </View>

        {currentVendor ? (
          <View style={styles.formCard}>
            <Text style={styles.heroTitle}>Application status</Text>
            <Text style={styles.heroText}>
              {vendorApplicationStatus === "approved"
                ? "Your vendor application has been approved. Your dashboard is ready."
                : vendorApplicationStatus === "rejected"
                  ? "Your application was rejected. Update your details with support before reapplying."
                  : "Your application is pending review. We’re checking your business details now."}
            </Text>
            <View style={[styles.statusBanner, vendorApplicationStatus === "approved" ? styles.statusApproved : styles.statusPending]}>
              <Text style={styles.statusBannerText}>{vendorApplicationStatus || "pending"}</Text>
            </View>
          </View>
        ) : (
        <View style={styles.formCard}>
          <Field
            label="Restaurant Name"
            value={form.name}
            onChangeText={(value) => updateField("name", value)}
            placeholder="Spice Route Cafe"
            icon="storefront-outline"
          />
          <Field
            label="Contact Number"
            value={form.contactNumber}
            onChangeText={(value) => updateField("contactNumber", value)}
            placeholder="9876543210"
            keyboardType="phone-pad"
            icon="call-outline"
          />
          <View style={styles.field}>
            <Text style={styles.label}>College or University</Text>
            <TouchableOpacity
              style={styles.selectorInput}
              activeOpacity={0.85}
              onPress={() => setInstitutionModalVisible(true)}
            >
              <Ionicons
                name="location-outline"
                size={18}
                color={COLORS.primaryLight}
                style={styles.inputIcon}
              />
              <Text style={[styles.selectorText, !form.university && styles.selectorPlaceholder]} numberOfLines={1}>
                {form.university || "Select the campus where this vendor operates"}
              </Text>
              <Ionicons name="chevron-down" size={18} color={COLORS.muted} />
            </TouchableOpacity>
          </View>
          <Field
            label="Cuisine"
            value={form.cuisine}
            onChangeText={(value) => updateField("cuisine", value)}
            placeholder="Indian Street Food"
            icon="restaurant-outline"
          />
          <Field
            label="Vendor Gmail"
            value={form.vendorEmail}
            onChangeText={(value) => updateField("vendorEmail", value)}
            placeholder="yourbrand@gmail.com"
            keyboardType="email-address"
            icon="mail-outline"
          />

          <TouchableOpacity
            style={[styles.submitButton, saving && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={saving}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[COLORS.accent, "#FB923C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitGradient}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Text style={styles.submitText}>Create Vendor Account</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
        )}
      </ScrollView>

      <Modal
        visible={institutionModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setInstitutionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose campus</Text>
              <TouchableOpacity onPress={() => setInstitutionModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={institutions}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.institutionRow, form.university === item && styles.institutionRowActive]}
                  onPress={() => {
                    updateField("university", item);
                    setInstitutionModalVisible(false);
                  }}
                >
                  <Text style={[styles.institutionText, form.university === item && styles.institutionTextActive]}>
                    {item}
                  </Text>
                  {form.university === item ? (
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                  ) : null}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  headerGradient: {
    paddingTop: 56,
    paddingHorizontal: 22,
    paddingBottom: 28,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 28,
    fontFamily: "Outfit_700Bold",
  },
  headerSub: {
    color: "rgba(255,255,255,0.84)",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    fontFamily: "Outfit_400Regular",
  },
  content: {
    padding: 20,
    gap: 18,
  },
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF7ED",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  heroBadgeText: {
    color: "#9A3412",
    fontSize: 12,
    fontFamily: "Outfit_600SemiBold",
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontFamily: "Outfit_700Bold",
    marginBottom: 8,
  },
  heroText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: "Outfit_400Regular",
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: COLORS.text,
    marginBottom: 8,
    marginLeft: 4,
    fontFamily: "Outfit_600SemiBold",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 52,
    paddingHorizontal: 12,
  },
  inputWrapMultiline: {
    alignItems: "flex-start",
    paddingTop: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontFamily: "Outfit_400Regular",
  },
  inputMultiline: {
    minHeight: 78,
    textAlignVertical: "top",
  },
  selectorInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 52,
    paddingHorizontal: 12,
  },
  selectorText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontFamily: "Outfit_400Regular",
  },
  selectorPlaceholder: {
    color: COLORS.muted,
  },
  submitButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.8,
  },
  submitGradient: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  submitText: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
  },
  statusBanner: {
    alignSelf: "flex-start",
    marginTop: 16,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  statusPending: {
    backgroundColor: "#FEF3C7",
  },
  statusApproved: {
    backgroundColor: "#DCFCE7",
  },
  statusBannerText: {
    textTransform: "capitalize",
    color: COLORS.text,
    fontFamily: "Outfit_700Bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "75%",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
  },
  institutionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  institutionRowActive: {
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  institutionText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    fontFamily: "Outfit_500Medium",
    marginRight: 12,
  },
  institutionTextActive: {
    color: COLORS.primary,
    fontFamily: "Outfit_700Bold",
  },
});
