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
  Alert
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getAdminPayments, getAdminSettlements, settleAdminVendorPayout } from "../api";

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

function MetricCard({ label, value, color, icon }) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: color + "14" }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export default function AdminPaymentsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [audit, setAudit] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [settlingVendorId, setSettlingVendorId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [paymentAudit, vendorSettlements] = await Promise.all([
        getAdminPayments(),
        getAdminSettlements()
      ]);
      setAudit(paymentAudit);
      setSettlements(vendorSettlements || []);
    } catch (error) {
      Alert.alert("Error", "Unable to load payment audit right now.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadData();
  }

  async function handleSettle(vendor) {
    try {
      setSettlingVendorId(vendor.vendorId);
      const result = await settleAdminVendorPayout(vendor.vendorId);
      Alert.alert(
        "Payout Settled",
        `${vendor.vendorName} marked settled for Rs ${Number(result?.settledAmount || 0).toLocaleString()}.`
      );
      await loadData();
    } catch (error) {
      Alert.alert("Error", "Could not settle this vendor payout.");
    } finally {
      setSettlingVendorId(null);
    }
  }

  const metrics = audit?.metrics || {
    pendingVendorSettlementAmount: 0,
    settledVendorPayoutAmount: 0,
    unverifiedPaidOrders: 0
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.header}>
        <LinearGradient colors={[COLORS.primaryLight, COLORS.primary]} style={styles.headerGradient}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Payments & Settlements</Text>
          <Text style={styles.headerSub}>See which paid orders were verified and what each vendor is still owed.</Text>
        </LinearGradient>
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
          <View style={styles.metricGrid}>
            <MetricCard
              label="Pending Settlements"
              value={`Rs ${Number(metrics.pendingVendorSettlementAmount || 0).toLocaleString()}`}
              icon="cash-outline"
              color={COLORS.accent}
            />
            <MetricCard
              label="Settled Amount"
              value={`Rs ${Number(metrics.settledVendorPayoutAmount || 0).toLocaleString()}`}
              icon="checkmark-circle-outline"
              color={COLORS.success}
            />
            <MetricCard
              label="Unverified Paid Orders"
              value={metrics.unverifiedPaidOrders || 0}
              icon="alert-circle-outline"
              color={COLORS.error}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Vendor Settlements</Text>
            {settlements.length ? settlements.map((vendor) => (
              <View key={vendor.vendorId} style={styles.vendorRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vendorTitle}>{vendor.vendorName}</Text>
                  <Text style={styles.vendorMeta}>
                    Pending: Rs {Number(vendor.pendingSettlementAmount || 0).toLocaleString()} • Settled: Rs {Number(vendor.settledAmount || 0).toLocaleString()}
                  </Text>
                  <Text style={styles.vendorMeta}>
                    Verified revenue: Rs {Number(vendor.verifiedCompletedRevenue || 0).toLocaleString()} • Unverified paid: Rs {Number(vendor.unverifiedPaidRevenue || 0).toLocaleString()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.settleButton,
                    (!vendor.pendingSettlementAmount || settlingVendorId === vendor.vendorId) && styles.settleButtonDisabled
                  ]}
                  disabled={!vendor.pendingSettlementAmount || settlingVendorId === vendor.vendorId}
                  onPress={() => handleSettle(vendor)}
                >
                  <Text style={styles.settleButtonText}>
                    {settlingVendorId === vendor.vendorId ? "Settling..." : "Settle"}
                  </Text>
                </TouchableOpacity>
              </View>
            )) : <Text style={styles.emptyText}>No vendor settlement data yet.</Text>}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Recent Payment Audit</Text>
            {(audit?.recentPayments || []).map((row) => (
              <View key={`${row.orderId}-${row.vendorId}`} style={styles.auditRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.auditTitle}>#{row.orderId} • {row.customerName}</Text>
                  <Text style={styles.auditMeta}>
                    {row.vendorName} • {row.status} • {row.paymentVerified ? "Verified" : "Unverified"} • {row.vendorPayoutStatus}
                  </Text>
                </View>
                <Text style={styles.auditAmount}>Rs {Number(row.totalPrice || 0).toLocaleString()}</Text>
              </View>
            ))}
            {!audit?.recentPayments?.length && <Text style={styles.emptyText}>No payment audit rows yet.</Text>}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Needs Review</Text>
            {(audit?.unverifiedPayments || []).map((row) => (
              <View key={`unverified-${row.orderId}-${row.vendorId}`} style={styles.auditRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.auditTitle}>#{row.orderId} • {row.customerName}</Text>
                  <Text style={[styles.auditMeta, { color: COLORS.error }]}>
                    {row.vendorName} • {row.paymentMethod} • payment not verified
                  </Text>
                </View>
                <Text style={styles.auditAmount}>Rs {Number(row.totalPrice || 0).toLocaleString()}</Text>
              </View>
            ))}
            {!audit?.unverifiedPayments?.length && <Text style={styles.emptyText}>No unverified paid orders right now.</Text>}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: "hidden" },
  headerGradient: { paddingTop: 56, paddingHorizontal: 22, paddingBottom: 28 },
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
  metricGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  metricCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  metricIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  metricValue: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 4 },
  metricLabel: { color: COLORS.muted, fontFamily: "Outfit_500Medium" },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 14 },
  vendorRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
  },
  vendorTitle: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 4 },
  vendorMeta: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 20 },
  settleButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  settleButtonDisabled: {
    backgroundColor: "#CBD5E1",
  },
  settleButtonText: { color: "#FFF", fontFamily: "Outfit_700Bold" },
  auditRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
  },
  auditTitle: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 4 },
  auditMeta: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 20 },
  auditAmount: { color: COLORS.primary, fontFamily: "Outfit_700Bold", marginLeft: 12 },
  emptyText: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 21 },
});
