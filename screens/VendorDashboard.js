import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
  Platform,
  UIManager,
  LayoutAnimation,
  ActivityIndicator,
  Animated,
  RefreshControl,
  Alert,
  Easing
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";


const AnimatedIcon = Animated.createAnimatedComponent(Ionicons);

const { width } = Dimensions.get("window");

import {
  getOrdersByVendor,
  updateOrderStatusByCustomerAPI
} from "../api";

// Enable LayoutAnimation
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// --- PALETTE CONSTANTS (Aero Blue Theme) ---
const COLORS_THEME = {
  aeroBlue: "#3949AB", // Replace Aero Blue with Primary Light
  steelBlue: "#1A237E", // Replace Steel Blue with Primary
  darkNavy: "#0D133E",
  white: "#FFFFFF",
  grayText: "#6B7280",
  background: "#F4F6FA",
  border: "rgba(0,0,0,0.08)",
  card: "#FFFFFF",
  aeroBlueLight: "rgba(57, 73, 171, 0.15)",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
};

// --- Helper: Stat Item ---
const StatItem = ({ label, value, icon, color }) => (
  <View style={styles.statItemContainer}>
    <View style={[styles.statIconCircle, { backgroundColor: color + '15' }]}>
      <Ionicons name={icon} size={18} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// --- Helper: Order Card (Kitchen Ticket Style) ---
const OrderTicket = ({ order, onUpdateStatus, onScanPickup }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return COLORS_THEME.warning;
      case 'preparing': return COLORS_THEME.aeroBlue;
      case 'ready': return COLORS_THEME.steelBlue;
      case 'completed': return COLORS_THEME.success;
      default: return COLORS_THEME.grayText;
    }
  };

  const statusColor = getStatusColor(order.status);

  return (
    <View style={styles.ticketCard}>
      <View style={[styles.ticketStatusBar, { backgroundColor: statusColor }]} />

      <View style={styles.ticketContent}>
        {/* Header */}
        <View style={styles.ticketHeader}>
          <View>
            <Text style={styles.ticketLabel}>ORDER #{String(order.id).slice(-4)}</Text>
            <Text style={styles.customerName}>{order.customer}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {order.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Items List */}
        <View style={styles.itemsList}>
          {order.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={[styles.bullet, { backgroundColor: statusColor }]} />
              <Text style={styles.itemText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Footer & Actions */}
        <View style={styles.ticketFooter}>
          <View>
            <Text style={styles.timeText}>Placed at {order.time}</Text>
            <Text style={styles.priceText}>Total: ₹{order.price}</Text>
          </View>

          {order.status === 'pending' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS_THEME.warning }]}
              onPress={() => onUpdateStatus(order.id, 'preparing')}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnText}>Accept</Text>
              <Ionicons name="flame" size={16} color="#FFF" />
            </TouchableOpacity>
          )}

          {order.status === 'preparing' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS_THEME.steelBlue }]}
              onPress={() => onUpdateStatus(order.id, 'ready')}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnText}>Mark Ready</Text>
              <Ionicons name="checkmark-circle" size={16} color="#FFF" />
            </TouchableOpacity>
          )}

          {order.status === 'ready' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: COLORS_THEME.success }]}
              onPress={() => onScanPickup(order)}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnText}>Scan Pickup</Text>
              <Ionicons name="qr-code-outline" size={16} color="#FFF" />
            </TouchableOpacity>
          )}

          {order.status === 'completed' && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-done" size={18} color={COLORS_THEME.success} />
              <Text style={[styles.completedText, { color: COLORS_THEME.success }]}>Done</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default function VendorDashboard({ navigation }) {
  const [dailyIncome, setDailyIncome] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [doneCount, setDoneCount] = useState(0);


  const { user, currentVendor } = useAuth();
  const vendorId = currentVendor?.id;
  const { colors } = useTheme();

  const incomeAnim = useRef(new Animated.Value(0)).current;
  const breathAnim = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    React.useCallback(() => {
      if (vendorId) {
        fetchVendorOrders();
      }
    }, [vendorId])
  );

  useEffect(() => {
    Animated.parallel([
      Animated.timing(incomeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }),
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

  const fetchVendorOrders = async () => {
    if (!vendorId) return;

    try {
      setLoading(true);
      const vendorOrders = await getOrdersByVendor(vendorId);


      // --- FILTER ONLY TODAY'S ORDERS (IST) ---
      const nowUTC = new Date();
      const nowIST = new Date(nowUTC.getTime() + 5.5 * 60 * 60 * 1000);

      const startTodayIST = new Date(nowIST);
      startTodayIST.setHours(0, 0, 0, 0);

      const endTodayIST = new Date(nowIST);
      endTodayIST.setHours(23, 59, 59, 999);

      const todaysOrders = vendorOrders.filter(o => {
        const createdUTC = new Date(o.createdAt);
        const createdIST = new Date(createdUTC.getTime() + 5.5 * 60 * 60 * 1000);
        return createdIST >= startTodayIST && createdIST <= endTodayIST;
      });



      const normalizeStatus = (s) => {
        if (!s) return "pending";
        const st = s.toString().trim().toLowerCase();
        if (st.includes("pend")) return "pending";
        if (st.includes("prep") || st.includes("cook") || st.includes("progress")) return "preparing";
        if (st.includes("ready")) return "ready";
        if (st.includes("complet") || st.includes("done")) return "completed";
        return "pending";
      };

      const grouped = {};

      vendorOrders.forEach(order => {
        const orderId = order.orderId;
        if (!orderId) return;

        const status = normalizeStatus(order.status);
        const customerId = order.customerId;
        const menuName = order.menuName;
        const qty = Number(order.quantity ?? 1);
        const price = Number(order.totalPrice ?? 0);
        const createdAt = new Date(order.createdAt);

        // Convert UTC → IST (+5:30)
        const ist = new Date(createdAt.getTime() + 5.5 * 60 * 60 * 1000);

        if (!grouped[orderId]) {
          grouped[orderId] = {
            id: orderId,
            customerId,
            customer: order.customerName || "Guest",
            address: "Pickup",
            status: status.toLowerCase(),
            time: ist.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true }),
            price: 0,
            items: [],
            pickupQrPayload: order.pickupQrPayload || "",
            pickupCode: order.pickupCode || "",
            pickupVerifiedAt: order.pickupVerifiedAt || null
          };
        } else {
          if (grouped[orderId].status === "completed" && status !== "completed") {
            grouped[orderId].status = status.toLowerCase();
          }
        }

        grouped[orderId].pickupQrPayload = grouped[orderId].pickupQrPayload || order.pickupQrPayload || "";
        grouped[orderId].pickupCode = grouped[orderId].pickupCode || order.pickupCode || "";
        grouped[orderId].pickupVerifiedAt = grouped[orderId].pickupVerifiedAt || order.pickupVerifiedAt || null;
        const exists = grouped[orderId].items.find(i => i.name === menuName);
        if (exists) exists.quantity += qty;
        else grouped[orderId].items.push({ name: menuName, quantity: qty });

        grouped[orderId].price += price;
      });

      const allOrdersArr = Object.values(grouped).map(o => ({
        ...o,
        items: o.items.map(i => `${i.quantity}x ${i.name}`)
      }));

      // Active = pending + preparing (for UI)
      const activeOrders = allOrdersArr
        .filter(o => o.status === "pending" || o.status === "preparing" || o.status === "ready")
        .sort((a, b) => b.id - a.id);

      // Completed = only completed
      const completedOrders = allOrdersArr.filter(o => o.status === "completed");

      // Update states
      setOrders(activeOrders);
      setDoneCount(completedOrders.length);


      // -----------------------------
      // FIXED: TODAY'S EARNINGS (IST)
      // -----------------------------
      const todayIST = new Date();
      todayIST.setHours(0, 0, 0, 0);

      const todaysIncome = vendorOrders
        .filter(o => {
          const createdUTC = new Date(o.createdAt);

          // Convert UTC → IST (+5:30)
          const createdIST = new Date(createdUTC.getTime() + 5.5 * 60 * 60 * 1000);

          createdIST.setHours(0, 0, 0, 0);

          return (
            o.status?.toLowerCase().includes("complet") &&
            createdIST.getTime() === todayIST.getTime()
          );
        })
        .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

      setDailyIncome(todaysIncome);



    } catch (err) {
      console.log("Error loading vendor orders:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchVendorOrders();
  };

  const updateOrderStatus = async (id, newStatus) => {
    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

      const order = orders.find(o => o.id === id);
      if (!order) return;

      setOrders(prev =>
        prev.map(o =>
          o.customerId === order.customerId && o.status !== "completed"
            ? { ...o, status: newStatus }
            : o
        )
      );

      await updateOrderStatusByCustomerAPI(order.customerId, newStatus);

      if (newStatus === 'completed') {
        setTimeout(() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setOrders(prev => prev.filter(o => o.id !== id));
          setDailyIncome(prev => prev + order.price);
        }, 500);
      }

    } catch (err) {
      console.log("Order update failed:", err);
    }
  };

  const activeOrders = orders;
  const pendingCount = activeOrders.filter(o => o.status === 'pending').length;
  const preparingCount = activeOrders.filter(o => o.status === 'preparing').length;
  const readyCount = activeOrders.filter(o => o.status === 'ready').length;
  const fulfillmentStatus = activeOrders.length > 0 ? "Handling live kitchen traffic" : "Ready for new orders";

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />


      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS_THEME.aeroBlue]}
            tintColor={COLORS_THEME.aeroBlue}
          />
        }
      >
        {/* 1. Scrollable Header Block */}
        <View style={styles.headerBlock}>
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
                { name: "cash-outline", size: 42, top: '25%', right: '10%', rotate: '-10deg' },
                { name: "trending-up-outline", size: 54, top: '50%', left: '15%', rotate: '25deg' },
                { name: "receipt-outline", size: 45, top: '40%', right: '25%', rotate: '-5deg' },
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

            <View style={styles.headerTopRow}>
              <View>
                <Text style={styles.greetingText}>Hello, Chef!</Text>
                <Text style={styles.storeNameText}>{currentVendor?.name || user?.name || "My Store"}</Text>
              </View>
              <View style={[
                styles.statusPill,
                {
                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                  borderColor: COLORS_THEME.success
                }
              ]}>
                <View style={[styles.statusDot, { backgroundColor: COLORS_THEME.success }]} />
                <Text style={[styles.statusText, { color: '#FFFFFF' }]}>LIVE OPS</Text>
              </View>
            </View>

            <View style={styles.revenueContainer}>
              <Text style={styles.revenueLabel}>TODAY'S EARNINGS</Text>
              <Animated.Text style={[styles.revenueValue, { opacity: incomeAnim }]}>
                ₹{dailyIncome.toLocaleString()}
              </Animated.Text>
            </View>
          </LinearGradient>
        </View>

        {/* 2. Command Center Card */}
        <View style={styles.commandCenter}>
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.controlTitle}>Fulfillment Status</Text>
              <Text style={styles.controlSub}>{fulfillmentStatus}</Text>
            </View>
            <View style={styles.liveBadge}>
              <Ionicons name="flash-outline" size={16} color={COLORS_THEME.success} />
              <Text style={styles.liveBadgeText}>Realtime</Text>
            </View>
          </View>

          <View style={styles.controlDivider} />
          <View style={styles.insightCard}>
            <Ionicons name="sparkles-outline" size={18} color={COLORS_THEME.warning} />
            <Text style={styles.insightText}>
              Order controls are now driven by live order status, not local demo toggles.
            </Text>
          </View>

          <View style={styles.controlDivider} />

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatItem label="Pending" value={pendingCount} icon="notifications" color={COLORS_THEME.warning} />
            <View style={styles.vertDivider} />
            <StatItem label="Prep" value={preparingCount} icon="flame" color={COLORS_THEME.aeroBlue} />
            <View style={styles.vertDivider} />
            <StatItem label="Ready" value={readyCount} icon="qr-code-outline" color={COLORS_THEME.steelBlue} />
            <View style={styles.vertDivider} />
            <StatItem label="Done" value={doneCount} icon="checkmark-done-circle" color={COLORS_THEME.success} />
          </View>
        </View>

        {/* 3. Live Orders Section */}
        <View style={styles.ordersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitleDark}>Active Tickets</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{activeOrders.length}</Text>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={COLORS_THEME.steelBlue} style={{ marginTop: 40 }} />
          ) : activeOrders.length > 0 ? (
            activeOrders.map(order => (
              <OrderTicket
                key={order.id}
                order={order}
                onUpdateStatus={updateOrderStatus}
                onScanPickup={(selectedOrder) => navigation.navigate("VendorPickupScanner", { order: selectedOrder })}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconBg}>
                <MaterialCommunityIcons name="clipboard-text-outline" size={32} color={COLORS_THEME.grayText} />
              </View>
              <Text style={styles.emptyTitle}>All Caught Up!</Text>
              <Text style={styles.emptyText}>
                {activeOrders.length === 0 ? "Waiting for new orders..." : "Kitchen load is under control."}
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS_THEME.background },

  // Scroll Content
  scrollContent: {
    paddingBottom: 20,
  },

  // 1. Header Block
  headerBlock: {
    marginBottom: -30, // Pull content up
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? 50 : 60,
    paddingHorizontal: 24,
    paddingBottom: 50, // Extra padding for overlap
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greetingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
  },
  storeNameText: {
    color: '#FFF',
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    // borderColor set inline based on status
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: '#FFF',
    fontSize: 11,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 0.5,
  },
  revenueContainer: {
    alignItems: 'center',
  },
  revenueLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  revenueValue: {
    color: '#FFF',
    fontSize: 42,
    fontFamily: 'Outfit_800ExtraBold',
    letterSpacing: -1,
  },

  // 2. Command Center Card
  commandCenter: {
    marginHorizontal: 20,
    borderRadius: 24,
    backgroundColor: '#FFF',
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 24,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  controlTitle: {
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    marginBottom: 4,
    color: COLORS_THEME.darkNavy,
  },
  controlSub: {
    fontSize: 13,
    color: COLORS_THEME.grayText,
    fontFamily: 'Outfit_400Regular',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  liveBadgeText: {
    color: COLORS_THEME.success,
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
  },
  controlDivider: {
    height: 1,
    marginVertical: 16,
    backgroundColor: '#F3F4F6',
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF7ED',
    borderRadius: 14,
    padding: 14,
  },
  insightText: {
    flex: 1,
    color: COLORS_THEME.darkNavy,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Outfit_500Medium',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8, // Reduced padding
  },
  vertDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#F3F4F6',
  },
  statItemContainer: {
    alignItems: 'center',
    flex: 1,
  },
  statIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    color: COLORS_THEME.darkNavy,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS_THEME.grayText,
    fontFamily: 'Outfit_500Medium',
  },

  // 3. Orders Section
  ordersSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  sectionTitleDark: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    color: COLORS_THEME.darkNavy,
  },
  countBadge: {
    backgroundColor: COLORS_THEME.error,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countText: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
  },

  // Order Ticket
  ticketCard: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: '#FFF',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  ticketStatusBar: {
    width: 6,
    height: '100%',
  },
  ticketContent: {
    flex: 1,
    padding: 16,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  ticketLabel: {
    fontSize: 11,
    fontFamily: 'Outfit_700Bold',
    color: '#9CA3AF',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  customerName: {
    fontSize: 16,
    fontFamily: 'Outfit_800ExtraBold',
    color: COLORS_THEME.darkNavy,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontFamily: 'Outfit_800ExtraBold',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 12,
  },
  itemsList: {
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 10,
  },
  itemText: {
    fontSize: 15,
    fontFamily: 'Outfit_500Medium',
    color: COLORS_THEME.darkNavy,
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: COLORS_THEME.grayText,
    marginBottom: 2,
    fontFamily: 'Outfit_400Regular',
  },
  priceText: {
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
    color: COLORS_THEME.darkNavy,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  actionBtnText: {
    color: '#FFF',
    fontFamily: 'Outfit_700Bold',
    fontSize: 13,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  completedText: {
    fontSize: 13,
    fontFamily: 'Outfit_700Bold',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyIconBg: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS_THEME.aeroBlueLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    color: COLORS_THEME.darkNavy,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    color: COLORS_THEME.grayText,
    fontFamily: 'Outfit_400Regular',
  },
});
