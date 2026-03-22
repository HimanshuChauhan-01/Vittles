import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  LayoutAnimation,
  Platform,
  UIManager,
  KeyboardAvoidingView,
  Keyboard,
  Image
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernInput from "../components/ui/ModernInput";
import GradientButton from "../components/ui/GradientButton";
import { requestPasswordReset } from "../api";
import { colors } from "../styles/colors";

const { height } = Dimensions.get("window");

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 15,
        stiffness: 90,
        mass: 1,
        useNativeDriver: true
      })
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleContinue = async () => {
    if (loading) {
      return;
    }

    Keyboard.dismiss();
    setError("");

    if (!email || !email.includes("@")) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await requestPasswordReset(email.trim());
      navigation.replace("ForgotPasswordOtp", {
        email: email.trim(),
        message: response?.message || "If that email exists, a password reset OTP has been sent"
      });
    } catch (requestError) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setError(requestError?.response?.data?.message || "Could not send OTP right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={["rgba(255,255,255,0.2)", "rgba(255,255,255,0.05)"]}
            style={styles.logoGradient}
          >
            <Image
              source={require("../assets/Vittles_3.jpg")}
              style={{ width: 100, height: 100, borderRadius: 20 }}
              resizeMode="contain"
            />
          </LinearGradient>
        </View>
        <Text style={styles.appName}>Reset Password</Text>
      </Animated.View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Animated.View style={[styles.formContainer, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.dragHandle} />
          <View style={styles.textGroup}>
            <Text style={styles.welcomeText}>Forgot Password?</Text>
            <Text style={styles.instructionText}>
              Enter your email and we will send you a one-time password to reset it.
            </Text>
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <ModernInput
            icon="mail-outline"
            placeholder="Email Address"
            value={email}
            onChangeText={(value) => {
              setError("");
              setEmail(value);
            }}
            keyboardType="email-address"
          />

          <GradientButton
            title="Send OTP"
            icon="arrow-forward"
            onPress={handleContinue}
            isLoading={loading}
            colors={colors.primaryGradient}
          />

          <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
            <Text style={styles.backLinkText}>Back to Login</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    height: height * 0.3,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 40 : 20,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  appName: {
    fontSize: 28,
    fontFamily: "Outfit_800ExtraBold",
    color: "#FFF",
  },
  keyboardAvoid: {
    flex: 1,
  },
  formContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 32,
    paddingTop: 16,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  textGroup: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 26,
    fontFamily: "Outfit_800ExtraBold",
    color: "#111827",
    marginBottom: 6,
  },
  instructionText: {
    fontSize: 15,
    color: "#6B7280",
    fontFamily: "Outfit_400Regular",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 13,
    flex: 1,
    fontFamily: "Outfit_500Medium",
  },
  backLink: {
    marginTop: 8,
    alignItems: "center",
  },
  backLinkText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: "Outfit_700Bold",
  },
});
