import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getVendorApplications, updateVendorApplicationStatus } from "../api";

const COLORS = {
  bg: "#F5F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  primary: "#1A237E",
  primaryLight: "#3949AB",
  success: "#16A34A",
  warning: "#F59E0B",
  danger: "#DC2626",
};

export default function AdminVendorApplicationsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    setLoading(true);
    try {
      const data = await getVendorApplications();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Could not load vendor applications.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(id, status) {
    setBusyId(id);
    try {
      await updateVendorApplicationStatus(id, status);
      await loadApplications();
    } catch (error) {
      Alert.alert("Update failed", "Could not update the application status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.header}>
        <LinearGradient colors={[COLORS.primaryLight, COLORS.primary]} style={styles.headerGradient}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Vendor Applications</Text>
          <Text style={styles.headerSub}>Approve serious partner applications and keep quality high.</Text>
        </LinearGradient>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {items.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No pending applications</Text>
              <Text style={styles.emptyText}>New partner requests will show up here.</Text>
            </View>
          ) : (
            items.map((item) => (
              <View key={item.id} style={styles.card}>
                <View style={styles.rowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.meta}>{item.vendorEmail || "No email provided"}</Text>
                    <Text style={styles.meta}>{item.university || "No location provided"}</Text>
                  </View>
                  <View style={[styles.statusPill, item.status === "rejected" ? styles.rejectedPill : styles.pendingPill]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                  </View>
                </View>

                <Text style={styles.cuisine}>{item.cuisine || "Cuisine not set"}</Text>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => handleDecision(item.id, "rejected")}
                    disabled={busyId === item.id}
                  >
                    <Text style={styles.actionText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={() => handleDecision(item.id, "approved")}
                    disabled={busyId === item.id}
                  >
                    {busyId === item.id ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={[styles.actionText, { color: "#FFF" }]}>Approve</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: "hidden" },
  headerGradient: { paddingTop: 56, paddingHorizontal: 22, paddingBottom: 26 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center", justifyContent: "center", marginBottom: 18,
  },
  headerTitle: { color: "#FFF", fontSize: 27, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.86)", marginTop: 8, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20, gap: 16 },
  emptyCard: { backgroundColor: COLORS.card, padding: 22, borderRadius: 22, borderWidth: 1, borderColor: COLORS.border },
  emptyTitle: { color: COLORS.text, fontSize: 20, fontFamily: "Outfit_700Bold", marginBottom: 6 },
  emptyText: { color: COLORS.muted, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  card: { backgroundColor: COLORS.card, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14 },
  rowTop: { flexDirection: "row", gap: 12, marginBottom: 10 },
  name: { color: COLORS.text, fontSize: 19, fontFamily: "Outfit_700Bold", marginBottom: 6 },
  meta: { color: COLORS.muted, fontFamily: "Outfit_400Regular", marginBottom: 3 },
  cuisine: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 16 },
  statusPill: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  pendingPill: { backgroundColor: "#FEF3C7" },
  rejectedPill: { backgroundColor: "#FEE2E2" },
  statusText: { textTransform: "capitalize", fontFamily: "Outfit_600SemiBold", color: COLORS.text },
  actionRow: { flexDirection: "row", gap: 10 },
  actionButton: { flex: 1, minHeight: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  rejectButton: { backgroundColor: "#FFF1F2", borderWidth: 1, borderColor: "#FECDD3" },
  approveButton: { backgroundColor: COLORS.success },
  actionText: { color: COLORS.danger, fontFamily: "Outfit_700Bold" },
});
