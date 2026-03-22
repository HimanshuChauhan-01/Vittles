import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URLS } from './config';
import {
  fetchCurrentUserProfile,
  getInstitutionsApi,
  getPublicPromosApi,
  trackPromoClickApi,
  trackPromoImpressionsApi,
  createAdvertisingLeadApi,
  requestPasswordResetEmail,
  verifyPasswordResetOtpApi,
  resetPasswordWithOtp,
} from './services/api/authService';
import {
  getAllVendorsApi,
  getVendorByIdApi,
  getMyVendorApi,
  createVendorApi,
  updateVendorApi,
  getVendorMenuApi,
  addMenuItemApi,
  updateMenuItemAvailabilityApi,
  deleteMenuItemApi,
  getOrdersByVendorApi,
  getOrdersByCustomerApi,
  verifyOrderPickupApi,
  createReviewApi,
  getReviewsByVendorApi,
  getReviewsByCustomerApi,
  deleteReviewApi,
  importMediaFromUrlApi,
  placeOrderApi,
  updateOrderStatusByCustomerApi as updateOrderStatusByCustomerApiCall,
  getAdminOverviewApi,
  getAdminPaymentsApi,
  getAdminSettlementsApi,
  settleAdminVendorPayoutApi,
  getAdminPromosApi,
  createAdminPromoApi,
  updateAdminPromoApi,
  deleteAdminPromoApi,
  getAdminAdvertisingLeadsApi,
  updateAdminAdvertisingLeadStatusApi,
  getVendorApplicationsApi,
  updateVendorApplicationStatusApi,
  createRefundRequestApi,
  getRefundRequestsForCustomerApi,
  getAdminRefundRequestsApi,
  resolveRefundRequestApi,
  getWalletSummaryApi,
  getWalletTransactionsApi,
  getWalletWithdrawalsApi,
  createWalletWithdrawalApi,
  getAdminCoinWithdrawalsApi,
  resolveAdminCoinWithdrawalApi,
} from './services/api/vendorService';
import {
  getNotificationsApi,
  getVendorNotificationsApi,
  markNotificationReadApi,
  deleteNotificationApiCall,
  clearAllNotificationsApi,
  clearAllVendorNotificationsApi,
} from './services/api/notificationService';

/* =========================================================================
   MAIN CUSTOMER API
   ========================================================================= */

const BASE_URL = API_URLS.CUSTOMER;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  async config => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor for errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      console.log('API Error:', error.response.data);
    }
    return Promise.reject(error);
  }
);

// Get vendor's menu
export const getVendorMenu = async (vendorId) => getVendorMenuApi(vendorId);

// Add item to vendor's menu
export const addMenuItem = async (vendorId, menuItem) => {
  try {
    console.log("addMenuItem called with:", JSON.stringify(menuItem));
    /* 
       Ensure we send BOTH foodType and isVeg to satisfy backend.
       Derived from either property to be safe.
    */
    const isVeg = menuItem.isVeg !== undefined ? menuItem.isVeg : (menuItem.foodType === "Veg");
    const foodType = menuItem.foodType || (isVeg ? "Veg" : "Non-Veg");

    const payload = {
      itemName: menuItem.itemName ?? menuItem.name,
      price: menuItem.price,
      category: menuItem.category,
      description: menuItem.description,
      foodType: foodType,
      isVeg: isVeg, // Sending explicit boolean as well
      available: menuItem.available,
    };
    return await addMenuItemApi(vendorId, payload);
  } catch (error) {
    console.error('Error adding menu item:', error);
    throw error;
  }
};

// Update menu item availability
export const updateMenuItemAvailability = async (vendorId, itemId, available) =>
  updateMenuItemAvailabilityApi(vendorId, itemId, available);

// Delete menu item
export const deleteMenuItem = async (vendorId, itemId) => deleteMenuItemApi(vendorId, itemId);

// NEW: Vendor fetching functions
export const getAllVendors = async (institution) => getAllVendorsApi(institution);

export const getVendorById = async (vendorId) => getVendorByIdApi(vendorId);

export const getMyVendor = async () => getMyVendorApi();

export const searchVendors = async (query) => {
  try {
    const allVendors = await getAllVendorsApi();
    return allVendors.filter((vendor) =>
      vendor.name?.toLowerCase().includes(query.toLowerCase())
    );
  } catch (error) {
    console.error('Error searching vendors:', error);
    throw error;
  }
};

export const createVendor = async (vendorData) => createVendorApi(vendorData);

export const updateVendor = async (vendorId, vendorData) => updateVendorApi(vendorId, vendorData);

export const getOrdersByVendor = async (vendorId) => getOrdersByVendorApi(vendorId);
export const verifyOrderPickup = async (scannedValue, expectedOrderId, pickupCode) =>
  verifyOrderPickupApi(scannedValue, expectedOrderId, pickupCode);

export const createReview = async (payload) => createReviewApi(payload);

export const getReviewsByVendor = async (vendorId) => getReviewsByVendorApi(vendorId);

export const getMyReviews = async (customerId) => getReviewsByCustomerApi(customerId);

export const deleteReview = async (reviewId) => deleteReviewApi(reviewId);

export const importMediaFromUrl = async (payload) => importMediaFromUrlApi(payload);

export const getVendorApplications = async () => getVendorApplicationsApi();

export const getAdminOverview = async () => getAdminOverviewApi();
export const getAdminPayments = async () => getAdminPaymentsApi();
export const getAdminSettlements = async () => getAdminSettlementsApi();
export const settleAdminVendorPayout = async (vendorId) => settleAdminVendorPayoutApi(vendorId);
export const getAdminPromos = async () => getAdminPromosApi();
export const createAdminPromo = async (payload) => createAdminPromoApi(payload);
export const updateAdminPromo = async (promoId, payload) => updateAdminPromoApi(promoId, payload);
export const deleteAdminPromo = async (promoId) => deleteAdminPromoApi(promoId);
export const getAdminAdvertisingLeads = async (status) => getAdminAdvertisingLeadsApi(status);
export const updateAdminAdvertisingLeadStatus = async (leadId, status) =>
  updateAdminAdvertisingLeadStatusApi(leadId, status);
export const getWalletSummary = async () => getWalletSummaryApi();
export const getWalletTransactions = async () => getWalletTransactionsApi();
export const getWalletWithdrawals = async () => getWalletWithdrawalsApi();
export const createWalletWithdrawal = async (payload) => createWalletWithdrawalApi(payload);

export const updateVendorApplicationStatus = async (vendorId, status) =>
  updateVendorApplicationStatusApi(vendorId, status);

export const createRefundRequest = async (payload) => createRefundRequestApi(payload);

export const getRefundRequestsForCustomer = async (customerId) => getRefundRequestsForCustomerApi(customerId);

export const getAdminRefundRequests = async (status) => getAdminRefundRequestsApi(status);

export const resolveRefundRequest = async (refundId, payload) => resolveRefundRequestApi(refundId, payload);
export const getAdminCoinWithdrawals = async (status) => getAdminCoinWithdrawalsApi(status);
export const resolveAdminCoinWithdrawal = async (withdrawalId, payload) =>
  resolveAdminCoinWithdrawalApi(withdrawalId, payload);

export const getOrdersByCustomer = async (customerId) => getOrdersByCustomerApi(customerId);

export const placeOrder = async (orderData) => {
  try {
    // orderData is already in correct backend format
    // {
    //   customerId,
    //   customerName,
    //   vendorId,
    //   vendorName,
    //   items: [ {menuId, menuName, quantity} ]
    // }

    const payload = {
      customerId: orderData.customerId,
      customerName: orderData.customerName,
      vendorId: orderData.vendorId,
      vendorName: orderData.vendorName,
      items: orderData.items,
      paymentMethod: orderData.paymentMethod,
      paymentOrderId: orderData.paymentOrderId,
      paymentId: orderData.paymentId,
      paymentSignature: orderData.paymentSignature,
      paymentStatus: orderData.paymentStatus
    };

    return await placeOrderApi(payload);

  } catch (error) {
    console.error("❌ Error placing order:", error.response?.data || error);
    throw error;
  }
};

// PATCH all orders of a customerId (vendor updating order status)
export const updateOrderStatusByCustomerAPI = async (customerId, status) =>
  updateOrderStatusByCustomerApiCall(customerId, status);

/* =========================================================================
   PAYMENT API (Spring Boot + Razorpay)
   ========================================================================= */

const paymentApi = axios.create({
  baseURL: API_URLS.PAYMENT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Create Razorpay order via Spring Boot backend
 * @param {number} amountInPaise - e.g. 10000 for ₹100
 */
export const createRazorpayOrder = async (amountInPaise) => {
  try {
    const response = await paymentApi.post('/api/payments/create-order', {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });
    return response.data; // { orderId, currency, amount, razorpayKeyId }
  } catch (error) {
    console.error('Error creating Razorpay order:', error.response?.data || error);
    throw error;
  }
};

/* =========================================================================
   NOTIFICATION API (Render)
   ========================================================================= */

// 👉 Use your real notification service URL
// 🔔 Get all notifications for a user
export const getNotifications = async (userId, limit = 20) => {
  return getNotificationsApi(userId, limit);
};

export const getVendorNotifications = async (vendorId, limit = 20) => {
  return getVendorNotificationsApi(vendorId, limit);
};

// 🔔 Mark one notification as read
// (these will 404 until you add endpoints in backend; they are wired
// to the "future" routes you might create)
export const markNotificationRead = async (notificationId) => {
  return markNotificationReadApi(notificationId);
};

// 🔔 Delete a single notification
export const deleteNotificationApi = async (notificationId) => {
  return deleteNotificationApiCall(notificationId);
};

// 🔔 Clear all notifications for a user
export const clearAllNotifications = async (userId) => {
  return clearAllNotificationsApi(userId);
};

export const clearAllVendorNotifications = async (vendorId) => {
  return clearAllVendorNotificationsApi(vendorId);
};

/* =========================================================================
   AUTH API (for /api/user/me)
   ========================================================================= */

/**
 * Fetch current user using JWT and return { id, name, email }
 */
export const fetchCurrentUser = async () => {
  return fetchCurrentUserProfile();
};

export const requestPasswordReset = async (email) => {
  return requestPasswordResetEmail(email);
};

export const getInstitutions = async () => {
  return getInstitutionsApi();
};

export const getPublicPromos = async () => {
  return getPublicPromosApi();
};

export const trackPromoImpressions = async (ids) => {
  return trackPromoImpressionsApi(ids);
};

export const trackPromoClick = async (promoId) => {
  return trackPromoClickApi(promoId);
};

export const createAdvertisingLead = async (payload) => {
  return createAdvertisingLeadApi(payload);
};

export const verifyPasswordResetOtp = async (email, otp) => {
  return verifyPasswordResetOtpApi(email, otp);
};

export const resetPassword = async (email, otp, newPassword) => {
  return resetPasswordWithOtp(email, otp, newPassword);
};

/* =========================================================================
   DEFAULT EXPORT
   ========================================================================= */

export default api;
