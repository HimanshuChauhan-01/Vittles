import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  LayoutAnimation
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernInput from "../components/ui/ModernInput";
import GradientButton from "../components/ui/GradientButton";
import { verifyPasswordResetOtp, resetPassword, requestPasswordReset } from "../api";
import { colors } from "../styles/colors";

export default function ForgotPasswordOtpScreen({ route, navigation }) {
  const email = useMemo(() => String(route?.params?.email || "").trim(), [route?.params?.email]);
  const initialMessage = useMemo(
    () => route?.params?.message || "Enter the OTP sent to your email.",
    [route?.params?.message]
  );
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState("otp");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(initialMessage);

  const handleVerifyOtp = async () => {
    setError("");
    setInfo("");

    if (!otp.trim()) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      await verifyPasswordResetOtp(email, otp.trim());
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setStep("password");
      setInfo("OTP verified. Enter your new password.");
    } catch (verifyError) {
      setError(verifyError?.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError("");
    setInfo("");
    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!strongPassword.test(newPassword)) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setError("Use at least 8 characters with uppercase, lowercase, and a number.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email, otp.trim(), newPassword);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setStep("done");
      setInfo("Password reset successful.");
    } catch (resetError) {
      setError(resetError?.response?.data?.message || "Could not reset password.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const response = await requestPasswordReset(email);
      setInfo(response?.message || "A new OTP has been sent.");
    } catch (resendError) {
      setError(resendError?.response?.data?.message || "Could not resend OTP.");
    } finally {
      setLoading(false);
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
            <Ionicons
              name={step === "done" ? "checkmark-done-outline" : "mail-open-outline"}
              size={28}
              color={colors.primary}
            />
          </View>
          <Text style={styles.title}>
            {step === "otp" ? "Enter OTP" : step === "password" ? "Set New Password" : "Password Updated"}
          </Text>
          <Text style={styles.subtitle}>
            {step === "done"
              ? `Your password has been updated for ${email}.`
              : `We sent a 6-digit OTP to ${email}.`}
          </Text>

          {info ? <Text style={styles.infoText}>{info}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {step === "otp" ? (
            <>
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
              />

              <GradientButton
                title="Verify OTP"
                icon="shield-checkmark-outline"
                onPress={handleVerifyOtp}
                isLoading={loading}
                colors={colors.primaryGradient}
              />

              <TouchableOpacity style={styles.secondaryButton} onPress={handleResend} disabled={loading}>
                <Text style={styles.secondaryButtonText}>Resend OTP</Text>
              </TouchableOpacity>
            </>
          ) : null}

          {step === "password" ? (
            <>
              <ModernInput
                icon="lock-closed-outline"
                placeholder="Enter new password"
                value={newPassword}
                onChangeText={(value) => {
                  setError("");
                  setInfo("");
                  setNewPassword(value);
                }}
                secureTextEntry
              />

              <GradientButton
                title="Update Password"
                icon="checkmark-outline"
                onPress={handleResetPassword}
                isLoading={loading}
                colors={colors.primaryGradient}
              />
            </>
          ) : null}

          {step === "done" ? (
            <GradientButton
              title="Back to Login"
              icon="log-in-outline"
              onPress={() => navigation.navigate("Login")}
              colors={colors.primaryGradient}
            />
          ) : null}

          <TouchableOpacity style={styles.backLink} onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.backLinkText}>Change email</Text>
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
