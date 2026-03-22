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
import { getAdminCoinWithdrawals, resolveAdminCoinWithdrawal } from "../api";

const COLORS = {
  bg: "#F4F7FB",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  primary: "#0F766E",
  primaryLight: "#14B8A6",
  success: "#16A34A",
  error: "#DC2626",
};

export default function AdminCoinWithdrawalsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [withdrawals, setWithdrawals] = useState([]);

  useEffect(() => {
    loadWithdrawals();
  }, []);

  async function loadWithdrawals() {
    try {
      setLoading(true);
      setWithdrawals(await getAdminCoinWithdrawals());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function handleResolve(withdrawalId, status) {
    try {
      await resolveAdminCoinWithdrawal(withdrawalId, {
        status,
        note: status === "approved" ? "Coins released for payout." : "Rejected after wallet review."
      });
      await loadWithdrawals();
      Alert.alert("Updated", `Withdrawal ${status}.`);
    } catch (error) {
      Alert.alert("Could not update withdrawal", error?.response?.data?.message || "Please try again.");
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
          <Text style={styles.headerTitle}>Coin Withdrawals</Text>
          <Text style={styles.headerSub}>Approve or reject customer coin cash-outs once they cross the 50 coin threshold.</Text>
        </LinearGradient>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadWithdrawals(); }} colors={[COLORS.primary]} />}
        >
          {withdrawals.map((withdrawal) => (
            <View key={withdrawal.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={styles.title}>{withdrawal.userName}</Text>
                  <Text style={styles.meta}>{withdrawal.userEmail}</Text>
                </View>
                <Text style={styles.amount}>Rs {Number(withdrawal.rupeeValue || 0).toLocaleString("en-IN")}</Text>
              </View>
              <Text style={styles.reason}>{withdrawal.coinsRequested} coins requested</Text>
              {!!withdrawal.note && <Text style={styles.details}>{withdrawal.note}</Text>}
              <Text style={styles.status}>Status: {String(withdrawal.status || "pending").toUpperCase()}</Text>

              {withdrawal.status === "pending" && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#ECFDF5" }]} onPress={() => handleResolve(withdrawal.id, "approved")}>
                    <Text style={[styles.actionText, { color: COLORS.success }]}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#FEF2F2" }]} onPress={() => handleResolve(withdrawal.id, "rejected")}>
                    <Text style={[styles.actionText, { color: COLORS.error }]}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}

          {withdrawals.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="cash-outline" size={38} color={COLORS.muted} />
              <Text style={styles.emptyText}>No coin withdrawals waiting right now.</Text>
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
