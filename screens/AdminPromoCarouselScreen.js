import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  createAdminPromo,
  deleteAdminPromo,
  getAdminPromos,
  getAllVendors,
  updateAdminPromo,
} from "../api";

const COLORS = {
  bg: "#F4F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  primary: "#1A237E",
  primaryLight: "#3949AB",
  success: "#16A34A",
  accent: "#F59E0B",
  error: "#DC2626",
};

const EMPTY_FORM = {
  vendorId: "",
  title: "",
  subtitle: "",
  description: "",
  priceLabel: "",
  image: "",
  displayOrder: "0",
  startAt: "",
  endAt: "",
  active: true,
};

function formatForInput(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 16);
}

function normalizePayload(form) {
  return {
    vendorId: Number(form.vendorId),
    title: form.title.trim(),
    subtitle: form.subtitle.trim(),
    description: form.description.trim(),
    priceLabel: form.priceLabel.trim(),
    image: form.image.trim(),
    displayOrder: Number(form.displayOrder || 0),
    startAt: form.startAt.trim() ? new Date(form.startAt).toISOString() : undefined,
    endAt: form.endAt.trim() ? new Date(form.endAt).toISOString() : undefined,
    active: Boolean(form.active),
  };
}

export default function AdminPromoCarouselScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [promos, setPromos] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [vendorQuery, setVendorQuery] = useState("");
  const [editingPromoId, setEditingPromoId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    loadData();
  }, []);

  const filteredVendors = useMemo(() => {
    const query = vendorQuery.trim().toLowerCase();
    if (!query) {
      return vendors;
    }

    return vendors.filter(
      (vendor) =>
        vendor.name?.toLowerCase().includes(query) ||
        String(vendor.id).includes(query)
    );
  }, [vendorQuery, vendors]);

  async function loadData() {
    try {
      setLoading(true);
      const [promoRows, vendorRows] = await Promise.all([
        getAdminPromos(),
        getAllVendors(),
      ]);
      setPromos(Array.isArray(promoRows) ? promoRows : []);
      setVendors(Array.isArray(vendorRows) ? vendorRows : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadData();
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingPromoId(null);
    setVendorQuery("");
  }

  function beginEdit(promo) {
    setEditingPromoId(promo.id);
    setForm({
      vendorId: String(promo.vendorId || ""),
      title: promo.title || "",
      subtitle: promo.subtitle || "",
      description: promo.description || "",
      priceLabel: promo.priceLabel || "",
      image: promo.image || "",
      displayOrder: String(promo.displayOrder || 0),
      startAt: formatForInput(promo.startAt),
      endAt: formatForInput(promo.endAt),
      active: promo.active !== false,
    });
  }

  async function handleSavePromo() {
    if (!form.vendorId || !form.title.trim()) {
      Alert.alert("Missing details", "Vendor and title are required.");
      return;
    }

    try {
      setSaving(true);
      const payload = normalizePayload(form);

      if (editingPromoId) {
        await updateAdminPromo(editingPromoId, payload);
      } else {
        await createAdminPromo(payload);
      }

      resetForm();
      await loadData();
      Alert.alert("Saved", editingPromoId ? "Promo updated." : "Promo created.");
    } catch (error) {
      Alert.alert(
        "Unable to save promo",
        error?.response?.data?.message || "Please review the schedule and selected vendor."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDeletePromo(promoId) {
    Alert.alert("Delete promo", "Remove this carousel item?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAdminPromo(promoId);
            if (editingPromoId === promoId) {
              resetForm();
            }
            await loadData();
          } catch (error) {
            Alert.alert("Unable to delete", "Please try again.");
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Promo Carousel</Text>
        <Text style={styles.headerSub}>
          Manage featured promos with vendor selection, scheduling, ordering, and analytics.
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>{editingPromoId ? "Edit Promo" : "Create Promo"}</Text>
                <Text style={styles.cardSub}>Only admin-managed promos appear on the home carousel.</Text>
              </View>
              {editingPromoId ? (
                <TouchableOpacity onPress={resetForm} style={styles.secondaryChip}>
                  <Text style={styles.secondaryChipText}>Cancel Edit</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <TextInput
              value={vendorQuery}
              onChangeText={setVendorQuery}
              placeholder="Search approved vendors"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vendorScroller}>
              {filteredVendors.map((vendor) => {
                const isSelected = String(vendor.id) === String(form.vendorId);
                return (
                  <TouchableOpacity
                    key={vendor.id}
                    onPress={() => setForm((current) => ({ ...current, vendorId: String(vendor.id) }))}
                    style={[styles.vendorChip, isSelected && styles.vendorChipActive]}
                  >
                    <Text style={[styles.vendorChipText, isSelected && styles.vendorChipTextActive]}>
                      {vendor.name} · ID {vendor.id}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {[
              ["title", "Title"],
              ["subtitle", "Subtitle"],
              ["description", "Description"],
              ["priceLabel", "Price label"],
              ["image", "Image URL"],
              ["displayOrder", "Display order"],
              ["startAt", "Start time (YYYY-MM-DDTHH:mm)"],
              ["endAt", "End time (YYYY-MM-DDTHH:mm)"],
            ].map(([key, label]) => (
              <TextInput
                key={key}
                value={form[key]}
                onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
                placeholder={label}
                placeholderTextColor="#94A3B8"
                multiline={key === "description" || key === "image"}
                style={[styles.input, key === "description" && styles.multilineInput]}
              />
            ))}

            <TouchableOpacity
              style={[styles.toggleRow, form.active && styles.toggleRowActive]}
              onPress={() => setForm((current) => ({ ...current, active: !current.active }))}
            >
              <Ionicons
                name={form.active ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={form.active ? COLORS.success : COLORS.muted}
              />
              <Text style={styles.toggleText}>{form.active ? "Promo is active" : "Promo is inactive"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryButton} onPress={handleSavePromo} disabled={saving}>
              <Text style={styles.primaryButtonText}>{saving ? "Saving..." : editingPromoId ? "Update Promo" : "Add To Carousel"}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Live Promo Analytics</Text>
            <Text style={styles.cardSub}>Tap a row to edit it. Metrics update from home carousel loads and clicks.</Text>

            {promos.length === 0 ? (
              <Text style={styles.emptyText}>No admin promos yet.</Text>
            ) : (
              promos.map((promo) => (
                <TouchableOpacity key={promo.id} onPress={() => beginEdit(promo)} activeOpacity={0.88} style={styles.promoRow}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.promoTitle}>{promo.title}</Text>
                    <Text style={styles.promoMeta}>Vendor ID {promo.vendorId} · Order {promo.displayOrder || 0}</Text>
                    <Text style={styles.promoMeta}>
                      {promo.active ? "Active" : "Inactive"} · {promo.startAt ? `Starts ${formatForInput(promo.startAt)}` : "Starts immediately"}
                    </Text>
                    <Text style={styles.promoMeta}>
                      Impressions {promo.impressionCount || 0} · Clicks {promo.clickCount || 0}
                    </Text>
                  </View>
                  <View style={styles.rowActions}>
                    <TouchableOpacity onPress={() => beginEdit(promo)} style={styles.editButton}>
                      <Ionicons name="create-outline" size={18} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeletePromo(promo.id)} style={styles.deleteButton}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56,
    paddingHorizontal: 22,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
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
  headerTitle: { color: "#FFF", fontSize: 27, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.86)", marginTop: 8, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20, gap: 16 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  cardTitle: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 6 },
  cardSub: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 20, marginBottom: 14 },
  secondaryChip: {
    backgroundColor: "#EEF2FF",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  secondaryChipText: {
    color: COLORS.primary,
    fontFamily: "Outfit_700Bold",
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D7DFEA",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Outfit_400Regular",
    color: COLORS.text,
    marginBottom: 12,
    backgroundColor: "#FAFCFF",
  },
  multilineInput: {
    minHeight: 84,
    textAlignVertical: "top",
  },
  vendorScroller: {
    marginBottom: 12,
  },
  vendorChip: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 8,
  },
  vendorChipActive: {
    backgroundColor: "#E8EEFF",
    borderColor: COLORS.primary,
  },
  vendorChipText: {
    color: COLORS.text,
    fontFamily: "Outfit_500Medium",
    fontSize: 13,
  },
  vendorChipTextActive: {
    color: COLORS.primary,
    fontFamily: "Outfit_700Bold",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D7DFEA",
    backgroundColor: "#FAFCFF",
    marginBottom: 12,
  },
  toggleRowActive: {
    borderColor: "#86EFAC",
    backgroundColor: "#F0FDF4",
  },
  toggleText: {
    color: COLORS.text,
    marginLeft: 10,
    fontFamily: "Outfit_600SemiBold",
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginTop: 4,
  },
  primaryButtonText: { color: "#FFF", fontFamily: "Outfit_700Bold", fontSize: 15 },
  promoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
  },
  promoTitle: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 4 },
  promoMeta: { color: COLORS.muted, fontFamily: "Outfit_400Regular", marginBottom: 2 },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  editButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF2FF",
  },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEE2E2",
  },
  emptyText: { color: COLORS.muted, fontFamily: "Outfit_400Regular" },
});
