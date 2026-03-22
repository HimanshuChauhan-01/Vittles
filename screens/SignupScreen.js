import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  Animated,
  Dimensions,
  LayoutAnimation,
  Platform,
  UIManager,
  KeyboardAvoidingView,
  Keyboard,
  Image,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../contexts/AuthContext";

import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernInput from "../components/ui/ModernInput";
import GradientButton from "../components/ui/GradientButton";
import { colors } from "../styles/colors";
import { getInstitutions } from "../api";

const { width, height } = Dimensions.get("window");

// Enable LayoutAnimation
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function SignupScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [institution, setInstitution] = useState("");
  const [institutions, setInstitutions] = useState([]);
  const [institutionModalVisible, setInstitutionModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 15,
        stiffness: 90,
        mass: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    const loadInstitutions = async () => {
      try {
        const data = await getInstitutions();
        setInstitutions(Array.isArray(data) ? data : []);
      } catch (fetchError) {
        console.log("Failed to load institutions:", fetchError);
        setInstitutions([]);
      }
    };

    loadInstitutions();
  }, []);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSignUp = async () => {
    if (isLoading) {
      return;
    }

    Keyboard.dismiss();
    setError("");

    // Validation
    if (!name || !email || !password || !institution) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      return setError("Please fill all fields.");
    }
    if (!validateEmail(email)) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      return setError("Please enter a valid email address.");
    }
    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!strongPassword.test(password)) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      return setError("Use at least 8 characters with uppercase, lowercase, and a number.");
    }

    setIsLoading(true);

    try {
      const result = await register(name, email, password, institution);

      if (result.success) {
        navigation.replace("SignupOtp", {
          email: result.email || email,
          message: result.message,
        });
      } else {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setError(result.error);
      }
    } catch (error) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      {/* Animated Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
            style={styles.logoGradient}
          >
            <Image source={require("../assets/Vittles_3.jpg")} style={{ width: 100, height: 100, borderRadius: 20 }} resizeMode="contain" />
          </LinearGradient>
        </View>
        <Text style={styles.appName}>Vittles</Text>
      </Animated.View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Animated.View
          style={[
            styles.formContainer,
            {
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.dragHandle} />

          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formScrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.textGroup}>
              <Text style={styles.welcomeText}>Create Account</Text>
              <Text style={styles.instructionText}>Sign up to get started</Text>
            </View>

            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <ModernInput
              icon="person-outline"
              placeholder="Full Name"
              value={name}
              onChangeText={(t) => { setError(''); setName(t); }}
              autoCapitalize="words"
            />

            <ModernInput
              icon="mail-outline"
              placeholder="Email Address"
              value={email}
              onChangeText={(t) => { setError(''); setEmail(t); }}
              keyboardType="email-address"
            />

            <ModernInput
              icon="lock-closed-outline"
              placeholder="Password"
              value={password}
              onChangeText={(t) => { setError(''); setPassword(t); }}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleSignUp}
            />

            <TouchableOpacity
              style={styles.selectorCard}
              activeOpacity={0.85}
              onPress={() => setInstitutionModalVisible(true)}
            >
              <View style={styles.selectorHeader}>
                <Ionicons name="school-outline" size={18} color={colors.primary} />
                <Text style={styles.selectorLabel}>College or University</Text>
              </View>
              <View style={styles.selectorValueRow}>
                <Text style={[styles.selectorValue, !institution && styles.selectorPlaceholder]} numberOfLines={1}>
                  {institution || "Choose your campus to unlock relevant vendors"}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#6B7280" />
              </View>
            </TouchableOpacity>

            <GradientButton
              title="Create Account"
              icon="arrow-forward"
              onPress={handleSignUp}
              isLoading={isLoading}
              colors={colors.primaryGradient}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>By signing up, you agree to our Terms & Privacy Policy</Text>
              <View style={styles.loginRow}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.loginLink}>Log In</Text>
                </TouchableOpacity>
              </View>
            </View>

          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>

      <Modal
        visible={institutionModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setInstitutionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select your institution</Text>
              <TouchableOpacity onPress={() => setInstitutionModalVisible(false)}>
                <Ionicons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={institutions}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.institutionRow, institution === item && styles.institutionRowActive]}
                  onPress={() => {
                    setInstitution(item);
                    setError("");
                    setInstitutionModalVisible(false);
                  }}
                >
                  <Text style={[styles.institutionText, institution === item && styles.institutionTextActive]}>
                    {item}
                  </Text>
                  {institution === item ? (
                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    height: height * 0.30,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
  },
  logoContainer: {
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  appName: {
    fontSize: 28,
    fontFamily: 'Outfit_800ExtraBold',
    color: '#FFF',
    letterSpacing: 0.5,
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  keyboardAvoid: {
    flex: 1,
  },

  // Bottom Sheet
  formContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.3,
    shadowRadius: 25,
    elevation: 20,
    overflow: 'hidden'
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  formScroll: {
    flex: 1,
  },
  formScrollContent: {
    paddingHorizontal: 32,
    paddingTop: 16,
    paddingBottom: 40,
  },

  textGroup: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 26,
    fontFamily: 'Outfit_800ExtraBold',
    color: '#111827',
    marginBottom: 6,
  },
  instructionText: {
    fontSize: 15,
    color: '#6B7280',
    fontFamily: 'Outfit_400Regular',
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    gap: 8
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    flex: 1,
    fontFamily: 'Outfit_500Medium',
  },

  footer: {
    alignItems: 'center',
    marginTop: 16,
    gap: 12
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  loginLink: {
    color: colors.primary,
    fontFamily: 'Outfit_700Bold',
    fontSize: 12,
  },
  selectorCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    marginBottom: 20,
  },
  selectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  selectorLabel: {
    color: '#111827',
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
  },
  selectorValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  selectorValue: {
    flex: 1,
    color: '#111827',
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
  },
  selectorPlaceholder: {
    color: '#9CA3AF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '75%',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    color: '#111827',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  institutionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  institutionRowActive: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  institutionText: {
    flex: 1,
    color: '#111827',
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    marginRight: 12,
  },
  institutionTextActive: {
    color: colors.primary,
    fontFamily: 'Outfit_700Bold',
  }

});
