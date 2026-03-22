import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { createWalletWithdrawal, getWalletSummary } from "../api";
import { useAuth } from "../contexts/AuthContext";

const COLORS = {
  bg: "#F6F8FC",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "rgba(15, 23, 42, 0.08)",
  primary: "#0F766E",
  primaryDeep: "#115E59",
  accent: "#F59E0B",
  success: "#16A34A",
};

function formatTransactionLabel(type) {
  switch (type) {
    case "earn":
      return "Coins earned";
    case "withdrawal_requested":
      return "Withdrawal requested";
    case "withdrawal_approved":
      return "Withdrawal approved";
    case "withdrawal_rejected":
      return "Withdrawal rejected";
    default:
      return "Wallet update";
  }
}

export default function WalletScreen({ navigation }) {
  const { refreshCurrentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [wallet, setWallet] = useState(null);
  const [coinsInput, setCoinsInput] = useState("50");
  const [note, setNote] = useState("");

  const minimumWithdrawal = Number(wallet?.minimumWithdrawalCoins || 50);

  async function loadWallet() {
    try {
      const data = await getWalletSummary();
      setWallet(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadWallet();
  }, []);

  const quickActions = useMemo(() => {
    const balance = Number(wallet?.balance || 0);
    return [minimumWithdrawal, balance].filter(
      (value, index, values) => value >= minimumWithdrawal && values.indexOf(value) === index
    );
  }, [wallet?.balance, minimumWithdrawal]);

  async function handleWithdrawalRequest() {
    const coins = Number(coinsInput);
    if (!Number.isInteger(coins) || coins < minimumWithdrawal) {
      Alert.alert("Invalid amount", `Minimum withdrawal is ${minimumWithdrawal} coins.`);
      return;
    }

    try {
      setSubmitting(true);
      await createWalletWithdrawal({ coins, note });
      await Promise.all([loadWallet(), refreshCurrentUser()]);
      setNote("");
      setCoinsInput(String(minimumWithdrawal));
      Alert.alert("Request submitted", "Your withdrawal request is now waiting for admin approval.");
    } catch (error) {
      Alert.alert("Could not request withdrawal", error?.response?.data?.message || "Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <View style={styles.headerWrap}>
        <LinearGradient colors={[COLORS.primary, COLORS.primaryDeep]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Coin Wallet</Text>
          <Text style={styles.headerSub}>Spend Rs 100, earn 1 coin. Each coin is worth Rs 1 and withdrawals unlock at 50 coins.</Text>
        </LinearGradient>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadWallet(); }} colors={[COLORS.primary]} />}
        >
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available coins</Text>
            <Text style={styles.balanceValue}>{Number(wallet?.balance || 0)}</Text>
            <Text style={styles.balanceHint}>Withdrawable value: Rs {Number(wallet?.rupeeValue || 0).toLocaleString("en-IN")}</Text>
            <View style={styles.ruleRow}>
              <View style={styles.rulePill}>
                <Ionicons name="flash-outline" size={14} color={COLORS.accent} />
                <Text style={styles.ruleText}>1 coin for every Rs 100 spent</Text>
              </View>
              <View style={styles.rulePill}>
                <Ionicons name="wallet-outline" size={14} color={COLORS.primaryDeep} />
                <Text style={styles.ruleText}>Min withdrawal {minimumWithdrawal} coins</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Request withdrawal</Text>
            <Text style={styles.sectionSub}>Coins turn into rupees at a 1:1 value after admin approval.</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              value={coinsInput}
              onChangeText={setCoinsInput}
              placeholder="Enter coins"
              placeholderTextColor={COLORS.muted}
            />
            <TextInput
              style={[styles.input, styles.noteInput]}
              multiline
              value={note}
              onChangeText={setNote}
              placeholder="Optional note for ops team"
              placeholderTextColor={COLORS.muted}
            />
            <View style={styles.quickRow}>
              {quickActions.map((amount) => (
                <TouchableOpacity key={amount} style={styles.quickChip} onPress={() => setCoinsInput(String(amount))}>
                  <Text style={styles.quickChipText}>{amount} coins</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.primaryButton, (!wallet?.canWithdraw || submitting) && styles.disabledButton]}
              onPress={handleWithdrawalRequest}
              disabled={!wallet?.canWithdraw || submitting}
            >
              <Text style={styles.primaryButtonText}>
                {submitting ? "Submitting..." : wallet?.canWithdraw ? "Request Withdrawal" : `Earn ${minimumWithdrawal} coins to unlock`}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Recent activity</Text>
            {wallet?.recentTransactions?.length ? (
              wallet.recentTransactions.map((transaction) => (
                <View key={transaction.id} style={styles.listItem}>
                  <View style={styles.listIcon}>
                    <Ionicons
                      name={transaction.coins > 0 ? "add-circle-outline" : transaction.type === "withdrawal_approved" ? "arrow-down-circle-outline" : "time-outline"}
                      size={18}
                      color={transaction.coins > 0 ? COLORS.success : COLORS.primaryDeep}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listTitle}>{formatTransactionLabel(transaction.type)}</Text>
                    <Text style={styles.listMeta}>{transaction.note || "Wallet activity"}</Text>
                  </View>
                  <Text style={[styles.listAmount, { color: transaction.coins > 0 ? COLORS.success : COLORS.text }]}>
                    {transaction.coins > 0 ? `+${transaction.coins}` : transaction.coins < 0 ? transaction.coins : `Rs ${transaction.rupeeValue}`}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Your wallet activity will appear here after your first completed order.</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Withdrawal history</Text>
            {wallet?.withdrawals?.length ? (
              wallet.withdrawals.map((withdrawal) => (
                <View key={withdrawal.id} style={styles.withdrawalItem}>
                  <View>
                    <Text style={styles.listTitle}>{withdrawal.coinsRequested} coins</Text>
                    <Text style={styles.listMeta}>{new Date(withdrawal.createdAt).toLocaleString("en-IN")}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      withdrawal.status === "approved"
                        ? styles.approvedPill
                        : withdrawal.status === "rejected"
                          ? styles.rejectedPill
                          : styles.pendingPill
                    ]}
                  >
                    <Text style={styles.statusPillText}>{String(withdrawal.status).toUpperCase()}</Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No withdrawal requests yet.</Text>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  headerWrap: { borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: "hidden" },
  header: { paddingTop: 56, paddingHorizontal: 22, paddingBottom: 30 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  headerTitle: { color: "#FFF", fontSize: 28, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.84)", marginTop: 8, lineHeight: 22, fontFamily: "Outfit_400Regular" },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20, paddingBottom: 30 },
  balanceCard: { backgroundColor: COLORS.card, borderRadius: 24, padding: 20, marginTop: -30, borderWidth: 1, borderColor: COLORS.border },
  balanceLabel: { color: COLORS.muted, fontFamily: "Outfit_500Medium" },
  balanceValue: { color: COLORS.text, fontSize: 42, fontFamily: "Outfit_700Bold", marginTop: 4 },
  balanceHint: { color: COLORS.primaryDeep, fontFamily: "Outfit_600SemiBold", marginTop: 4 },
  ruleRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  rulePill: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: "#F8FAFC" },
  ruleText: { color: COLORS.text, fontFamily: "Outfit_500Medium", fontSize: 12 },
  card: { backgroundColor: COLORS.card, borderRadius: 24, padding: 20, marginTop: 18, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontFamily: "Outfit_700Bold" },
  sectionSub: { color: COLORS.muted, fontFamily: "Outfit_400Regular", lineHeight: 20, marginTop: 6, marginBottom: 14 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: COLORS.text, fontFamily: "Outfit_500Medium", marginBottom: 12, backgroundColor: "#FCFDFE" },
  noteInput: { minHeight: 84, textAlignVertical: "top" },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  quickChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: "#ECFDF5" },
  quickChipText: { color: COLORS.primaryDeep, fontFamily: "Outfit_600SemiBold" },
  primaryButton: { backgroundColor: COLORS.primaryDeep, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  disabledButton: { opacity: 0.55 },
  primaryButtonText: { color: "#FFF", fontFamily: "Outfit_700Bold", fontSize: 15 },
  listItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  listIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center" },
  listTitle: { color: COLORS.text, fontFamily: "Outfit_600SemiBold" },
  listMeta: { color: COLORS.muted, fontFamily: "Outfit_400Regular", marginTop: 2 },
  listAmount: { fontFamily: "Outfit_700Bold" },
  withdrawalItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  statusPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  approvedPill: { backgroundColor: "#DCFCE7" },
  rejectedPill: { backgroundColor: "#FEE2E2" },
  pendingPill: { backgroundColor: "#FEF3C7" },
  statusPillText: { fontFamily: "Outfit_700Bold", fontSize: 11, color: COLORS.text },
  emptyText: { color: COLORS.muted, fontFamily: "Outfit_400Regular", marginTop: 10, lineHeight: 20 },
});
