import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getAdminRefundRequests, resolveRefundRequest } from "../api";

const COLORS = {
  bg: "#F4F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  primary: "#1A237E",
  primaryLight: "#3949AB",
  accent: "#F59E0B",
  success: "#16A34A",
  error: "#DC2626",
};

export default function AdminRefundRequestsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refunds, setRefunds] = useState([]);

  useEffect(() => {
    loadRefunds();
  }, []);

  async function loadRefunds() {
    try {
      setLoading(true);
      setRefunds(await getAdminRefundRequests());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function handleResolve(refundId, status) {
    try {
      await resolveRefundRequest(refundId, {
        status,
        resolutionNote: status === "approved" ? "Approved by operations." : "Rejected after review."
      });
      await loadRefunds();
      Alert.alert("Updated", `Refund ${status}.`);
    } catch (error) {
      Alert.alert("Could not update refund", error?.response?.data?.message || "Please try again.");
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
          <Text style={styles.headerTitle}>Refund Queue</Text>
          <Text style={styles.headerSub}>Review payment issues, protect trust, and keep support operations moving.</Text>
        </LinearGradient>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRefunds(); }} colors={[COLORS.primary]} />}
        >
          {refunds.map((refund) => (
            <View key={refund.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={styles.title}>Order #{refund.orderId}</Text>
                  <Text style={styles.meta}>{refund.customerName} • {refund.vendorName}</Text>
                </View>
                <Text style={styles.amount}>Rs {Number(refund.amount || 0).toLocaleString()}</Text>
              </View>
              <Text style={styles.reason}>{refund.reason}</Text>
              {!!refund.details && <Text style={styles.details}>{refund.details}</Text>}
              <Text style={styles.status}>Status: {String(refund.status || "pending").toUpperCase()}</Text>

              {refund.status === "pending" && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#ECFDF5" }]} onPress={() => handleResolve(refund.id, "approved")}>
                    <Text style={[styles.actionText, { color: COLORS.success }]}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#FEF2F2" }]} onPress={() => handleResolve(refund.id, "rejected")}>
                    <Text style={[styles.actionText, { color: COLORS.error }]}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}

          {refunds.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={38} color={COLORS.muted} />
              <Text style={styles.emptyText}>No refund requests right now.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: "hidden" },
  headerGradient: { paddingTop: 56, paddingHorizontal: 22, paddingBottom: 28 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center", marginBottom: 18 },
  headerTitle: { color: "#FFF", fontSize: 27, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.86)", marginTop: 8, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20 },
  card: { backgroundColor: COLORS.card, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: COLORS.border, marginBottom: 16 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  title: { color: COLORS.text, fontFamily: "Outfit_700Bold", fontSize: 17, marginBottom: 4 },
  meta: { color: COLORS.muted, fontFamily: "Outfit_400Regular" },
  amount: { color: COLORS.primary, fontFamily: "Outfit_700Bold" },
  reason: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 6 },
  details: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 20, marginBottom: 8 },
  status: { color: COLORS.muted, fontFamily: "Outfit_600SemiBold", marginTop: 4 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  actionBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  actionText: { fontFamily: "Outfit_700Bold" },
  emptyState: { alignItems: "center", marginTop: 60 },
  emptyText: { color: COLORS.muted, fontFamily: "Outfit_500Medium", marginTop: 10 },
});
