import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Modal,
  Animated,
  Dimensions,
  Alert,
  ActivityIndicator,
  Platform,
  UIManager,
  LayoutAnimation,
  Easing
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { getOrdersByVendor } from "../api";

const AnimatedIcon = Animated.createAnimatedComponent(Ionicons);

const { height, width } = Dimensions.get("window");

// Enable LayoutAnimation
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// --- PALETTE CONSTANTS (Aero Blue Theme) ---
const COLORS_THEME = {
  aeroBlue: "#7CB9E8",
  steelBlue: "#5A94C4",
  darkNavy: "#0A2342",
  white: "#FFFFFF",
  grayText: "#6B7280",
  background: "#F9FAFB",
  border: "rgba(0,0,0,0.08)",
  card: "#FFFFFF",
  aeroBlueLight: "rgba(124, 185, 232, 0.15)",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
};

const StatItem = ({ label, value, icon, color, delay = 0 }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 600,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.statItem, { opacity: anim, transform: [{ scale: anim }] }]}>
      <View style={[styles.statIconContainer, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
};

export default function VendorProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const { user, currentVendor, logout } = useAuth();

  // Local state
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [stats, setStats] = useState({ sales: 0, orders: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  // Animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(0)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;

  // Modal Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Entry animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(listAnim, { toValue: 1, duration: 700, delay: 250, useNativeDriver: true }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathAnim, {
            toValue: 1.1,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(breathAnim, {
            toValue: 1,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      )
    ]).start();
  }, []);

  // Fetch vendor business data
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        if (!currentVendor?.id) {
          setStats({ sales: 0, orders: 0, completed: 0 });
        } else {
          const orders = await getOrdersByVendor(currentVendor.id);
          const completedOrders = orders.filter((order) =>
            String(order.status || "").toLowerCase().includes("complet")
          );

          setStats({
            sales: completedOrders.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0),
            orders: orders.length,
            completed: completedOrders.length,
          });
        }
      } catch (err) {
        console.warn("Failed to load vendor data:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [currentVendor?.id]);

  // Modal handlers
  const showSignOutAlert = () => {
    setIsModalVisible(true);
    fadeAnim.setValue(0);
    slideAnim.setValue(height);
    scaleAnim.setValue(0.8);
    rotateAnim.setValue(0);

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
  };

  const hideAlert = (cb) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 260, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: height, duration: 260, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.8, duration: 260, useNativeDriver: true }),
    ]).start(() => {
      setIsModalVisible(false);
      if (cb) cb();
    });
  };

  const handleSignOut = async () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.05, duration: 120, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();

    hideAlert(async () => {
      try {
        await logout();
      } catch (err) {
        Alert.alert("Error", "Could not sign out.");
      }
    });
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Menu items
  const operationItems = [
    // { icon: "star-outline", title: "Reviews & Ratings", color: "#8B5CF6", badge: "New", badgeColor: "#F59E0B", onPress: () => navigation.navigate("VendorReviews") },
  ];

  const businessItems = [
    { icon: "wallet-outline", title: "Earnings & Payouts", color: "#3B82F6", onPress: () => navigation.navigate("VendorEarnings") },
    { icon: "business-outline", title: "Restaurant Details", color: "#EC4899", onPress: () => navigation.navigate("VendorSettings") },
  ];

  return (
    <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* 1. Header Background */}
      <View style={styles.headerBackground}>
        <LinearGradient
          colors={["#1A237E", "#303F9F", "#1A237E"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          locations={[0, 0.5, 1]}
          style={styles.headerGradient}
        >
          {/* --- Animated Background Decoration --- */}
          <View style={StyleSheet.absoluteFill}>
            {[
              { name: "restaurant-outline", size: 48, top: '10%', left: '5%', rotate: '15deg' },
              { name: "leaf-outline", size: 42, top: '25%', right: '10%', rotate: '-10deg' },
              { name: "nutrition-outline", size: 54, top: '50%', left: '15%', rotate: '25deg' },
              { name: "fast-food-outline", size: 40, top: '15%', left: '45%', rotate: '10deg' },
            ].map((icon, index) => (
              <AnimatedIcon
                key={index}
                name={icon.name}
                size={icon.size}
                color="rgba(255,255,255,0.06)"
                style={{
                  position: 'absolute',
                  top: icon.top,
                  left: icon.left,
                  right: icon.right,
                  bottom: icon.bottom,
                  transform: [
                    { scale: breathAnim },
                    { rotate: icon.rotate }
                  ]
                }}
              />
            ))}
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 2. Profile Card */}
        <Animated.View
          style={[
            styles.profileCard,
            {
              opacity: headerAnim,
              transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] }) }],
            },
          ]}
        >
          <View style={styles.profileHeader}>
            <View style={styles.avatarWrapper}>
              <LinearGradient colors={["#E1F0FA", "#FFF"]} style={styles.avatarGradient}>
                <Ionicons name="storefront" size={32} color={COLORS_THEME.steelBlue} />
              </LinearGradient>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.userName}>{currentVendor?.name || user?.restaurantName || user?.name || "My Restaurant"}</Text>
              <Text style={styles.userEmail}>{currentVendor?.vendorEmail || user?.email || "vendor@example.com"}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            {loading ? (
              <View style={{ flex: 1, paddingVertical: 20, alignItems: "center" }}>
                <ActivityIndicator size="small" color={COLORS_THEME.steelBlue} />
              </View>
            ) : (
              <>
                <StatItem label="Today's Sales" value={`₹${Number(stats.sales).toLocaleString()}`} icon="cash-outline" color={COLORS_THEME.success} delay={250} />
                <StatItem label="Orders" value={`${stats.orders}`} icon="receipt-outline" color={COLORS_THEME.warning} delay={350} />
                <StatItem label="Completed" value={`${stats.completed}`} icon="checkmark-done-circle" color={COLORS_THEME.error} delay={450} />
              </>
            )}
          </View>
        </Animated.View>

        {/* 3. Menu Sections */}
        <Animated.View
          style={{
            opacity: listAnim,
            transform: [{ translateY: listAnim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] }) }]
          }}
        >


          {/* Business */}
          <View style={styles.menuGroupContainer}>
            <Text style={styles.menuGroupTitle}>Business & Finance</Text>
            <View style={styles.menuList}>
              {businessItems.map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.menuItem, idx === businessItems.length - 1 && styles.lastMenuItem]}
                  activeOpacity={0.75}
                  onPress={item.onPress}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: item.color + "15" }]}>
                    <Ionicons name={item.icon} size={20} color={item.color} />
                  </View>
                  <Text style={styles.menuText}>{item.title}</Text>
                  <Ionicons name="chevron-forward" size={18} color={COLORS_THEME.grayText} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sign Out */}
          <TouchableOpacity
            style={styles.signOutButton}
            onPress={showSignOutAlert}
            activeOpacity={0.85}
          >
            <Text style={styles.signOutButtonText}>Log Out Vendor Account</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* --- Sign-Out Modal --- */}
      <Modal visible={isModalVisible} transparent animationType="none" statusBarTranslucent onRequestClose={() => hideAlert()}>
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <Animated.View
            style={[
              styles.customAlertContainer,
              { transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }
            ]}
          >
            <View style={styles.modalBgPattern}>
              <View style={[styles.modalCircle, { backgroundColor: COLORS_THEME.aeroBlue, top: -30, right: -30 }]} />
              <View style={[styles.modalCircle, { backgroundColor: COLORS_THEME.steelBlue, bottom: -20, left: -20 }]} />
            </View>

            <TouchableOpacity style={styles.closeModalBtn} onPress={() => hideAlert()}>
              <Ionicons name="close" size={22} color={COLORS_THEME.grayText} />
            </TouchableOpacity>

            <View style={styles.modalContent}>
              <Animated.View style={[styles.modalIconBox, { transform: [{ rotate: rotateInterpolate }] }]}>
                <LinearGradient
                  colors={["#1A237E", "#303F9F"]}
                  style={styles.modalIconGradient}
                >
                  <Ionicons name="log-out" size={28} color="#FFF" style={{ marginLeft: 4 }} />
                </LinearGradient>
              </Animated.View>

              <Text style={styles.modalTitle}>Closing Up?</Text>
              <Text style={styles.modalMessage}>Are you sure you want to log out? You will stop receiving order notifications.</Text>

              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleSignOut} activeOpacity={0.9}>
                <LinearGradient
                  colors={["#1A237E", "#303F9F"]}
                  style={styles.modalBtnGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalBtnText}>Yes, Log Out</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => hideAlert()}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS_THEME.background },

  // Header
  headerBackground: {
    height: 180,
    width: "100%",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
    position: "absolute",
    top: 0,
    zIndex: 0,
  },
  headerGradient: { flex: 1 },
  headerDecorationCircle: {
    position: "absolute",
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.05)"
  },
  headerDecorationCircleSmall: {
    position: "absolute",
    bottom: 20,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.03)"
  },

  scrollContent: {
    paddingTop: 100,
    paddingBottom: 30
  },

  // Profile Card
  profileCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    backgroundColor: COLORS_THEME.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 24
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20
  },
  avatarWrapper: { marginRight: 16 },
  avatarGradient: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFF",
    shadowColor: COLORS_THEME.aeroBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  profileInfo: { flex: 1 },
  userName: {
    fontSize: 20,
    fontFamily: 'Outfit_800ExtraBold',
    marginBottom: 4,
    color: COLORS_THEME.darkNavy,
  },
  userEmail: {
    fontSize: 13,
    marginBottom: 8,
    color: COLORS_THEME.grayText,
    fontFamily: 'Outfit_400Regular',
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: '#F3F4F6'
  },
  statItem: {
    alignItems: "center",
    flex: 1
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8
  },
  statValue: {
    fontSize: 16,
    fontFamily: 'Outfit_800ExtraBold',
    color: COLORS_THEME.darkNavy,
    marginBottom: 2
  },
  statLabel: {
    fontSize: 11,
    color: COLORS_THEME.grayText,
    fontFamily: 'Outfit_600SemiBold',
  },

  // Menus
  menuGroupContainer: { marginBottom: 20, paddingHorizontal: 20 },
  menuGroupTitle: {
    fontSize: 13,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 12,
    marginLeft: 4,
    textTransform: "uppercase",
    color: COLORS_THEME.grayText,
    letterSpacing: 0.5
  },
  menuList: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLORS_THEME.white,
    borderWidth: 1,
    borderColor: COLORS_THEME.border,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
  },
  lastMenuItem: { borderBottomWidth: 0 },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
    color: COLORS_THEME.darkNavy,
  },
  menuBadge: {
    backgroundColor: COLORS_THEME.error,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginRight: 8
  },
  menuBadgeText: { color: "#FFF", fontSize: 11, fontFamily: 'Outfit_700Bold' },

  // Buttons
  signOutButton: {
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.1)'
  },
  signOutButtonText: { color: COLORS_THEME.error, fontSize: 15, fontFamily: 'Outfit_800ExtraBold' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20
  },
  customAlertContainer: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    overflow: "hidden",
    backgroundColor: COLORS_THEME.white
  },
  modalBgPattern: { ...StyleSheet.absoluteFillObject, opacity: 0.08 },
  modalCircle: { position: "absolute", width: 100, height: 100, borderRadius: 50, opacity: 0.1 },
  closeModalBtn: { position: "absolute", top: 16, right: 16, zIndex: 10 },
  modalContent: { marginTop: 10, alignItems: "center", width: "100%" },
  modalIconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: 20,
    shadowColor: COLORS_THEME.steelBlue,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  modalIconGradient: { width: "100%", height: "100%", borderRadius: 36, justifyContent: "center", alignItems: "center" },
  modalTitle: { fontSize: 22, fontFamily: 'Outfit_800ExtraBold', marginBottom: 8, color: COLORS_THEME.darkNavy },
  modalMessage: { fontSize: 15, textAlign: "center", marginBottom: 24, lineHeight: 22, color: COLORS_THEME.grayText, fontFamily: 'Outfit_400Regular' },
  modalConfirmBtn: { width: "100%", borderRadius: 14, overflow: "hidden", marginBottom: 12 },
  modalBtnGradient: { paddingVertical: 14, alignItems: "center" },
  modalBtnText: { color: "#FFF", fontSize: 16, fontFamily: 'Outfit_700Bold' },
  modalCancelBtn: { paddingVertical: 10 },
  modalCancelText: { fontSize: 15, fontFamily: 'Outfit_600SemiBold', color: COLORS_THEME.grayText },
});
