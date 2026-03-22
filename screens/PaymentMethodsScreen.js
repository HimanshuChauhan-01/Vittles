import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function PaymentMethodsScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();

  const supportedApps = [
    { id: "gpay", name: "Google Pay", icon: "google", colors: ["#4285F4", "#34A853"] },
    { id: "phonepe", name: "PhonePe", icon: "cellphone-check", colors: ["#5F259F", "#9D50BB"] },
    { id: "paytm", name: "Paytm", icon: "wallet", colors: ["#002E6E", "#00B9F1"] },
    { id: "bhim", name: "BHIM UPI", icon: "bank-transfer", colors: ["#FF6B00", "#138808"] },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="#8B3358" />

      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#8B3358", "#670D2F", "#3A081C"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Payments</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.scanCard, { backgroundColor: colors.card, shadowColor: colors.border }]}>
          <View style={[styles.scanIconBox, { backgroundColor: colors.primary + "15" }]}>
            <MaterialCommunityIcons name="bank-transfer-out" size={32} color={colors.primary} />
          </View>
          <View style={styles.scanTextBox}>
            <Text style={[styles.scanTitle, { color: colors.text }]}>Direct UPI Only</Text>
            <Text style={[styles.scanSub, { color: colors.textSecondary }]}>
              Checkout is restricted to UPI apps and UPI IDs
            </Text>
          </View>
          <View style={styles.liveBadge}>
            <Text style={styles.liveBadgeText}>LIVE</Text>
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>What works right now</Text>
          <Text style={[styles.infoBody, { color: colors.textSecondary }]}>
            Razorpay opens directly into UPI-compatible payment options. Cards, wallets, EMI, and pay-later are intentionally disabled for this app.
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Supported UPI Apps</Text>

        <View style={styles.listContainer}>
          {supportedApps.map((method) => (
            <LinearGradient
              key={method.id}
              colors={method.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.card}
            >
              <View style={styles.cardLeft}>
                <View style={styles.iconCircle}>
                  <MaterialCommunityIcons name={method.icon} size={24} color={method.colors[0]} />
                </View>
                <View>
                  <Text style={styles.cardName}>{method.name}</Text>
                  <Text style={styles.cardId}>Use your own linked UPI account during checkout</Text>
                </View>
              </View>
              <Ionicons name="checkmark-circle" size={22} color="rgba(255,255,255,0.9)" />
            </LinearGradient>
          ))}
        </View>

        <View style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.noteRow}>
            <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
            <Text style={[styles.noteTitle, { color: colors.text }]}>No stored payment methods yet</Text>
          </View>
          <Text style={[styles.noteBody, { color: colors.textSecondary }]}>
            This screen is informational for now. Customers choose their UPI app directly inside the Razorpay checkout sheet.
          </Text>
        </View>

        <View style={styles.footerNote}>
          <MaterialCommunityIcons name="shield-check-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>UPI-secured checkout through Razorpay</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    height: 110,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
    elevation: 5,
    zIndex: 10,
  },
  headerGradient: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? 40 : 50,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "Outfit_700Bold",
    color: "#FFF",
  },
  scrollContent: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  scanCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scanIconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  scanTextBox: {
    flex: 1,
  },
  liveBadge: {
    backgroundColor: "#0F9D58",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  liveBadgeText: {
    color: "#FFF",
    fontSize: 11,
    fontFamily: "Outfit_700Bold",
  },
  scanTitle: {
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    marginBottom: 2,
  },
  scanSub: {
    fontSize: 13,
    fontFamily: "Outfit_400Regular",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Outfit_700Bold",
    marginBottom: 16,
    marginLeft: 4,
  },
  infoCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    marginBottom: 8,
  },
  infoBody: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Outfit_400Regular",
  },
  listContainer: {
    marginBottom: 16,
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  cardName: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "Outfit_700Bold",
    marginBottom: 2,
  },
  cardId: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
    maxWidth: width - 160,
  },
  noteCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 30,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
  },
  noteBody: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Outfit_400Regular",
  },
  footerNote: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.6,
    gap: 6,
  },
  footerText: {
    fontSize: 12,
    fontFamily: "Outfit_500Medium",
  },
});
