import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Alert,
  TextInput
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { verifyOrderPickup } from "../api";

const COLORS = {
  bg: "#081225",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  primary: "#1A237E",
  primaryLight: "#3949AB",
  success: "#16A34A",
  error: "#DC2626",
};

export default function VendorPickupScannerScreen({ navigation, route }) {
  const { order } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [submitting, setSubmitting] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [verifiedPickup, setVerifiedPickup] = useState(null);
  const [manualCode, setManualCode] = useState("");

  async function submitVerification({ scannedValue = "", pickupCode = "" }) {
    const result = await verifyOrderPickup(scannedValue, order?.id, pickupCode);
    setVerifiedPickup(result);
  }

  async function handleScan({ data }) {
    if (hasScanned || submitting) {
      return;
    }

    try {
      setHasScanned(true);
      setSubmitting(true);
      await submitVerification({ scannedValue: data });
    } catch (error) {
      Alert.alert(
        "Invalid QR",
        error?.response?.data?.message || "This QR does not match the selected vendor order.",
        [{ text: "Scan Again", onPress: () => setHasScanned(false) }]
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleManualVerify() {
    const normalizedCode = String(manualCode || "").trim().toUpperCase();
    if (!normalizedCode) {
      Alert.alert("Enter Code", "Ask the customer to show the pickup code from their order details.");
      return;
    }

    try {
      setSubmitting(true);
      setHasScanned(true);
      await submitVerification({ pickupCode: normalizedCode });
    } catch (error) {
      Alert.alert(
        "Invalid Code",
        error?.response?.data?.message || "This pickup code does not match the selected order.",
        [{ text: "Try Again", onPress: () => setHasScanned(false) }]
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!permission) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color={COLORS.primaryLight} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient colors={[COLORS.primaryLight, COLORS.primary]} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pickup Scanner</Text>
          <Text style={styles.headerSub}>Camera access is needed to scan the customer pickup QR.</Text>
        </LinearGradient>
        <View style={styles.permissionCard}>
          <Ionicons name="camera-outline" size={44} color={COLORS.primary} />
          <Text style={styles.permissionTitle}>Allow camera access</Text>
          <Text style={styles.permissionText}>Once enabled, point the camera at the customer QR to verify pickup.</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Enable Camera</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      {!verifiedPickup && (
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          onBarcodeScanned={hasScanned ? undefined : handleScan}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        />
      )}

      <LinearGradient colors={["rgba(8,18,37,0.8)", "rgba(8,18,37,0.2)"]} style={styles.topOverlay}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pickup Scanner</Text>
        <Text style={styles.headerSub}>
          {verifiedPickup
            ? `Pickup confirmed for order #${verifiedPickup?.orderId || order?.id || "----"}.`
            : `Scan the customer QR for order #${order?.id || "----"}.`}
        </Text>
      </LinearGradient>

      <View style={styles.bottomOverlay}>
        {!verifiedPickup ? <View style={styles.scanFrame} /> : <View />}
        <View style={styles.infoCard}>
          {verifiedPickup ? (
            <>
              <View style={styles.successHeader}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark-done-circle" size={26} color={COLORS.success} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>{verifiedPickup?.customerName || order?.customer || "Customer pickup"}</Text>
                  <Text style={styles.infoText}>Order received successfully and marked completed.</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Order</Text>
                <Text style={styles.metaValue}>#{verifiedPickup?.orderId}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Pickup Time</Text>
                <Text style={styles.metaValue}>
                  {verifiedPickup?.pickupVerifiedAt
                    ? new Date(verifiedPickup.pickupVerifiedAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true
                      })
                    : "--"}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Total</Text>
                <Text style={styles.metaValue}>Rs {Number(verifiedPickup?.totalAmount || 0).toLocaleString()}</Text>
              </View>

              <View style={styles.itemsBlock}>
                <Text style={styles.itemsTitle}>Items Collected</Text>
                {(verifiedPickup?.items || []).map((item, index) => (
                  <View key={`${item.menuId}-${index}`} style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.quantity}x {item.menuName}</Text>
                    <Text style={styles.itemPrice}>Rs {Number(item.totalPrice || 0).toLocaleString()}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => {
                    setVerifiedPickup(null);
                    setHasScanned(false);
                    setManualCode("");
                  }}
                >
                  <Text style={styles.retryButtonText}>Scan Another</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.doneButton} onPress={() => navigation.goBack()}>
                  <Text style={styles.doneButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.infoTitle}>{order?.customer || "Customer pickup"}</Text>
              <Text style={styles.infoText}>
                The QR must belong to this merchant order before the app marks it as received.
              </Text>
              {submitting ? (
                <View style={styles.inlineLoader}>
                  <ActivityIndicator size="small" color={COLORS.success} />
                  <Text style={styles.inlineLoaderText}>Verifying pickup...</Text>
                </View>
              ) : hasScanned ? (
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => {
                    setHasScanned(false);
                    setManualCode("");
                  }}
                >
                  <Text style={styles.retryButtonText}>Scan Again</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <Text style={styles.helperText}>Align the QR code inside the frame.</Text>
                  <View style={styles.manualSection}>
                    <Text style={styles.manualTitle}>Manual Pickup Code</Text>
                    <Text style={styles.manualText}>
                      If scanning fails, enter the pickup code shown in the customer's order details.
                    </Text>
                    <TextInput
                      value={manualCode}
                      onChangeText={(value) => setManualCode(String(value || "").toUpperCase())}
                      placeholder="Enter pickup code"
                      placeholderTextColor="rgba(255,255,255,0.36)"
                      autoCapitalize="characters"
                      autoCorrect={false}
                      style={styles.manualInput}
                    />
                    <TouchableOpacity style={styles.manualButton} onPress={handleManualVerify}>
                      <Text style={styles.manualButtonText}>Verify Code</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg },
  header: { paddingTop: 56, paddingHorizontal: 22, paddingBottom: 28 },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  headerTitle: { color: "#FFF", fontSize: 26, fontFamily: "Outfit_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.86)", marginTop: 8, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  permissionCard: {
    margin: 20,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    padding: 24,
    alignItems: "center",
  },
  permissionTitle: { marginTop: 14, fontSize: 20, color: COLORS.text, fontFamily: "Outfit_700Bold" },
  permissionText: { marginTop: 8, textAlign: "center", color: COLORS.muted, lineHeight: 21, fontFamily: "Outfit_400Regular" },
  permissionButton: {
    marginTop: 18,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  permissionButtonText: { color: "#FFF", fontFamily: "Outfit_700Bold" },
  topOverlay: { paddingTop: 56, paddingHorizontal: 22, paddingBottom: 24 },
  bottomOverlay: { flex: 1, justifyContent: "space-between", padding: 22 },
  scanFrame: {
    marginTop: 40,
    alignSelf: "center",
    width: 240,
    height: 240,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.9)",
    backgroundColor: "transparent",
  },
  infoCard: {
    backgroundColor: "rgba(8,18,37,0.86)",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  infoTitle: { color: "#FFF", fontSize: 18, fontFamily: "Outfit_700Bold", marginBottom: 6 },
  infoText: { color: "rgba(255,255,255,0.82)", lineHeight: 21, fontFamily: "Outfit_400Regular" },
  successHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  successIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(22,163,74,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  metaLabel: {
    color: "rgba(255,255,255,0.72)",
    fontFamily: "Outfit_400Regular",
  },
  metaValue: {
    color: "#FFF",
    fontFamily: "Outfit_700Bold",
  },
  itemsBlock: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  itemsTitle: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    marginBottom: 10,
  },
  itemName: {
    flex: 1,
    color: "#FFF",
    fontFamily: "Outfit_500Medium",
    paddingRight: 10,
  },
  itemPrice: {
    color: "#C7D2FE",
    fontFamily: "Outfit_700Bold",
  },
  actionsRow: {
    flexDirection: "row",
    marginTop: 18,
    justifyContent: "space-between",
  },
  manualSection: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  manualTitle: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Outfit_700Bold",
    marginBottom: 6,
  },
  manualText: {
    color: "rgba(255,255,255,0.72)",
    lineHeight: 20,
    fontFamily: "Outfit_400Regular",
    marginBottom: 10,
  },
  manualInput: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#FFF",
    fontFamily: "Outfit_600SemiBold",
    letterSpacing: 1.5,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  manualButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#A5B4FC",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  manualButtonText: {
    color: COLORS.primary,
    fontFamily: "Outfit_700Bold",
  },
  helperText: { marginTop: 12, color: "#A5B4FC", fontFamily: "Outfit_600SemiBold" },
  retryButton: {
    marginTop: 14,
    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  retryButtonText: { color: COLORS.primary, fontFamily: "Outfit_700Bold" },
  doneButton: {
    marginTop: 14,
    backgroundColor: COLORS.success,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  doneButtonText: {
    color: "#FFF",
    fontFamily: "Outfit_700Bold",
  },
  inlineLoader: { marginTop: 14, flexDirection: "row", alignItems: "center" },
  inlineLoaderText: { marginLeft: 8, color: "#DCFCE7", fontFamily: "Outfit_600SemiBold" },
});
