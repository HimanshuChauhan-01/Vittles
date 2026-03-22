import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ProfileScreen from "../screens/ProfileScreen";
import PersonalInfoScreen from "../screens/PersonalInfoScreen.js";
import PaymentMethodsScreen from "../screens/PaymentMethodsScreen";
import OrderHistoryScreen from "../screens/OrderHistoryScreen";
import OrderDetailsScreen from "../screens/OrderDetailsScreen"; // Import the new screen
import MyReviewsScreen from "../screens/MyReviewsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import HelpSupportScreen from "../screens/HelpSupportScreen";
import PrivacyPolicyScreen from "../screens/PrivacyPolicyScreen";
import WishlistScreen from "../screens/WishlistScreen";
import BecomeVendorScreen from "../screens/BecomeVendorScreen";
import AdminVendorApplicationsScreen from "../screens/AdminVendorApplicationsScreen";
import AdminDashboardScreen from "../screens/AdminDashboardScreen";
import AdminRefundRequestsScreen from "../screens/AdminRefundRequestsScreen";
import WalletScreen from "../screens/WalletScreen";
import AdminCoinWithdrawalsScreen from "../screens/AdminCoinWithdrawalsScreen";
import AdminPromoCarouselScreen from "../screens/AdminPromoCarouselScreen";
import AdvertiseShopScreen from "../screens/AdvertiseShopScreen";
import AdminAdvertisingLeadsScreen from "../screens/AdminAdvertisingLeadsScreen";
import AdminPaymentsScreen from "../screens/AdminPaymentsScreen";

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
  return (
    <Stack.Navigator>
      {/* ✅ Changed name from "ProfileHome" → "Profile" */}
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: "Account",
          headerShown: false
        }}
      />
      <Stack.Screen
        name="PersonalInfo"
        component={PersonalInfoScreen}
        options={{
          title: "Personal Information",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PaymentMethods"
        component={PaymentMethodsScreen}
        options={{ title: "Payment Methods", headerShown: false, }}
      />
      <Stack.Screen
        name="OrderHistory"
        component={OrderHistoryScreen}
        options={{ title: "Order History", headerShown: false, }}
      />
      <Stack.Screen
        name="Wallet"
        component={WalletScreen}
        options={{ title: "Coin Wallet", headerShown: false }}
      />

      {/* ✅ Added OrderDetails Screen */}
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{
          headerShown: false,
          presentation: 'card'
        }}
      />

      <Stack.Screen
        name="MyReviews"
        component={MyReviewsScreen}
        options={{ title: "My Reviews", headerShown: false, }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: "Settings", headerShown: false, }}
      />
      <Stack.Screen
        name="HelpSupport"
        component={HelpSupportScreen}
        options={{ title: "Help & Support", headerShown: false, }}
      />
      <Stack.Screen
        name="AdvertiseShop"
        component={AdvertiseShopScreen}
        options={{ title: "Advertise Your Shop", headerShown: false }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicyScreen}
        options={{ title: "Privacy Policy", headerShown: false, }}
      />
      <Stack.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{ title: "My Favorites", headerShown: false }}
      />
      <Stack.Screen
        name="BecomeVendor"
        component={BecomeVendorScreen}
        options={{ title: "Become a Vendor", headerShown: false }}
      />
      <Stack.Screen
        name="AdminVendorApplications"
        component={AdminVendorApplicationsScreen}
        options={{ title: "Vendor Applications", headerShown: false }}
      />
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ title: "Operations Dashboard", headerShown: false }}
      />
      <Stack.Screen
        name="AdminRefundRequests"
        component={AdminRefundRequestsScreen}
        options={{ title: "Refund Requests", headerShown: false }}
      />
      <Stack.Screen
        name="AdminCoinWithdrawals"
        component={AdminCoinWithdrawalsScreen}
        options={{ title: "Coin Withdrawals", headerShown: false }}
      />
      <Stack.Screen
        name="AdminPromoCarousel"
        component={AdminPromoCarouselScreen}
        options={{ title: "Promo Carousel", headerShown: false }}
      />
      <Stack.Screen
        name="AdminPayments"
        component={AdminPaymentsScreen}
        options={{ title: "Payments & Settlements", headerShown: false }}
      />
      <Stack.Screen
        name="AdminAdvertisingLeads"
        component={AdminAdvertisingLeadsScreen}
        options={{ title: "Advertising Leads", headerShown: false }}
      />
    </Stack.Navigator>
  );
}
