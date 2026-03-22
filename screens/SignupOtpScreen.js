import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernInput from "../components/ui/ModernInput";
import GradientButton from "../components/ui/GradientButton";
import { useAuth } from "../contexts/AuthContext";
import { colors } from "../styles/colors";

export default function SignupOtpScreen({ route, navigation }) {
  const seededEmail = useMemo(() => String(route?.params?.email || "").trim(), [route?.params?.email]);
  const { verifySignupOtp, resendSignupOtp } = useAuth();
  const [email] = useState(seededEmail);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(route?.params?.message || "Enter the OTP sent to your email.");

  const handleVerify = async () => {
    setError("");
    setInfo("");

    if (!email || !otp.trim()) {
      setError("Enter the OTP sent to your email.");
      return;
    }

    setLoading(true);
    try {
      const result = await verifySignupOtp(email, otp.trim());
      if (result.success) {
        Alert.alert("Account verified", "Your account is ready. Taking you to restaurants now.");
      } else {
        setError(result.error);
      }
    } catch (verifyError) {
      setError("Could not verify OTP right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    setResending(true);
    try {
      const result = await resendSignupOtp(email);
      if (result.success) {
        setInfo(result.message);
      } else {
        setError(result.error);
      }
    } catch (resendError) {
      setError("Could not resend OTP right now.");
    } finally {
      setResending(false);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons name="mail-open-outline" size={28} color={colors.primary} />
          </View>
          <Text style={styles.title}>Verify Your Email</Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit OTP to{" "}
            <Text style={styles.emailText}>{email || "your email"}</Text>
          </Text>

          {info ? <Text style={styles.infoText}>{info}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <ModernInput
            icon="key-outline"
            placeholder="Enter OTP"
            value={otp}
            onChangeText={(value) => {
              setError("");
              setInfo("");
              setOtp(value.replace(/[^0-9]/g, "").slice(0, 6));
            }}
            keyboardType="number-pad"
            maxLength={6}
          />

          <GradientButton
            title="Verify & Continue"
            icon="checkmark-circle-outline"
            onPress={handleVerify}
            isLoading={loading}
            colors={colors.primaryGradient}
          />

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleResend}
            disabled={resending}
            activeOpacity={0.85}
          >
            <Text style={styles.secondaryButtonText}>
              {resending ? "Resending..." : "Resend OTP"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backLink}
            onPress={() => navigation.navigate("Signup")}
          >
            <Text style={styles.backLinkText}>Change signup details</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary + "14",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontFamily: "Outfit_700Bold",
    color: "#111827",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
    fontFamily: "Outfit_400Regular",
    marginBottom: 18,
  },
  emailText: {
    color: "#111827",
    fontFamily: "Outfit_600SemiBold",
  },
  infoText: {
    backgroundColor: "#EFF6FF",
    color: "#1D4ED8",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    fontFamily: "Outfit_500Medium",
  },
  errorText: {
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    fontFamily: "Outfit_500Medium",
  },
  secondaryButton: {
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  secondaryButtonText: {
    color: "#111827",
    fontSize: 15,
    fontFamily: "Outfit_600SemiBold",
  },
  backLink: {
    marginTop: 16,
    alignItems: "center",
  },
  backLinkText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: "Outfit_600SemiBold",
  },
});
