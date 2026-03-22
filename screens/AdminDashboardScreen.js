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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getAdminOverview } from "../api";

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
  info: "#0EA5E9",
  error: "#DC2626",
};

function MetricCard({ label, value, icon, color }) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export default function AdminDashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    loadOverview();
  }, []);

  async function loadOverview() {
    try {
      setLoading(true);
      const data = await getAdminOverview();
      setOverview(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadOverview();
  }

  const metrics = overview?.metrics || {
    totalUsers: 0,
    approvedVendors: 0,
    pendingVendorApplications: 0,
    todaysOrders: 0,
    todaysRevenue: 0,
    unreadNotifications: 0,
    pendingRefundRequests: 0,
    pendingCoinWithdrawals: 0,
    verifiedPaidOrders: 0,
    unverifiedPaidOrders: 0,
    pendingVendorSettlementAmount: 0,
    settledVendorPayoutAmount: 0,
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.header}>
        <LinearGradient colors={[COLORS.primaryLight, COLORS.primary]} style={styles.headerGradient}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Operations Dashboard</Text>
          <Text style={styles.headerSub}>A founder view of marketplace traction, revenue, and supply growth.</Text>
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
          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>Today</Text>
            <Text style={styles.heroRevenue}>Rs {Number(metrics.todaysRevenue || 0).toLocaleString()}</Text>
            <Text style={styles.heroText}>Gross completed-order revenue captured today.</Text>
          </View>

          <View style={styles.metricGrid}>
            <MetricCard label="Users" value={metrics.totalUsers} icon="people-outline" color={COLORS.primary} />
            <MetricCard label="Live Vendors" value={metrics.approvedVendors} icon="storefront-outline" color={COLORS.success} />
            <MetricCard label="Pending Apps" value={metrics.pendingVendorApplications} icon="time-outline" color={COLORS.accent} />
            <MetricCard label="Orders Today" value={metrics.todaysOrders} icon="receipt-outline" color={COLORS.info} />
            <MetricCard label="Pending Refunds" value={metrics.pendingRefundRequests || 0} icon="wallet-outline" color={COLORS.error} />
            <MetricCard label="Coin Cashouts" value={metrics.pendingCoinWithdrawals || 0} icon="cash-outline" color={COLORS.accent} />
            <MetricCard label="Verified Payments" value={metrics.verifiedPaidOrders || 0} icon="checkmark-circle-outline" color={COLORS.success} />
            <MetricCard label="Unverified Paid" value={metrics.unverifiedPaidOrders || 0} icon="alert-circle-outline" color={COLORS.error} />
          </View>

          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>Settlements</Text>
            <Text style={styles.heroRevenue}>Rs {Number(metrics.pendingVendorSettlementAmount || 0).toLocaleString()}</Text>
            <Text style={styles.heroText}>
              Pending vendor payouts from completed verified orders. Settled so far: Rs {Number(metrics.settledVendorPayoutAmount || 0).toLocaleString()}.
            </Text>
          </View>

          <View style={styles.actionCard}>
            <Text style={styles.sectionTitle}>Operator Actions</Text>
            <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate("AdminVendorApplications")}>
              <View>
                <Text style={styles.actionTitle}>Review Vendor Applications</Text>
                <Text style={styles.actionText}>Approve supply partners and unlock storefront growth.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate("AdminRefundRequests")}>
              <View>
                <Text style={styles.actionTitle}>Resolve Refund Requests</Text>
                <Text style={styles.actionText}>Handle payment escalations and keep customer trust high.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate("AdminCoinWithdrawals")}>
              <View>
                <Text style={styles.actionTitle}>Review Coin Withdrawals</Text>
                <Text style={styles.actionText}>Approve customer cash-outs once loyalty balances clear the threshold.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate("AdminPromoCarousel")}>
              <View>
                <Text style={styles.actionTitle}>Manage Promo Carousel</Text>
                <Text style={styles.actionText}>Only admins can publish home-screen carousel promos.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate("AdminPayments")}>
              <View>
                <Text style={styles.actionTitle}>Payments & Settlements</Text>
                <Text style={styles.actionText}>Audit payment verification and settle vendor payouts from one place.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.actionCard}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            {(overview?.recentOrders || []).map((order) => (
              <View key={order.orderId} style={styles.orderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderTitle}>#{order.orderId} • {order.customerName}</Text>
                  <Text style={styles.orderMeta}>
                    {order.vendorName} • {order.status} • {order.paymentVerified ? "Verified" : "Unverified"} • {order.vendorPayoutStatus || "pending"}
                  </Text>
                </View>
                <Text style={styles.orderAmount}>Rs {Number(order.totalPrice || 0).toLocaleString()}</Text>
              </View>
            ))}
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
    width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center", justifyContent: "center", marginBottom: 18,
  },
  headerTitle: { color: "#FFF", fontSize: 27, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.86)", marginTop: 8, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20, gap: 16 },
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  heroEyebrow: { color: COLORS.muted, fontFamily: "Outfit_600SemiBold", marginBottom: 6, textTransform: "uppercase" },
  heroRevenue: { color: COLORS.text, fontSize: 30, fontFamily: "Outfit_700Bold", marginBottom: 6 },
  heroText: { color: COLORS.muted, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 16 },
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
  metricValue: { color: COLORS.text, fontSize: 22, fontFamily: "Outfit_700Bold", marginBottom: 4 },
  metricLabel: { color: COLORS.muted, fontFamily: "Outfit_500Medium" },
  actionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 14 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  actionTitle: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 4 },
  actionText: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 20, maxWidth: 250 },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
  },
  orderTitle: { color: COLORS.text, fontFamily: "Outfit_600SemiBold", marginBottom: 4 },
  orderMeta: { color: COLORS.muted, fontFamily: "Outfit_400Regular" },
  orderAmount: { color: COLORS.primary, fontFamily: "Outfit_700Bold" },
});
