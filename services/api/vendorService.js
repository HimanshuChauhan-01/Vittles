import { authApi } from "../backendApi";

export async function getAllVendorsApi(institution) {
  const response = await authApi.get("/vendors", {
    params: institution ? { institution } : undefined
  });
  return response.data;
}

export async function getVendorByIdApi(vendorId) {
  const response = await authApi.get(`/vendors/${vendorId}`);
  return response.data;
}

export async function getMyVendorApi() {
  const response = await authApi.get("/api/vendor/me");
  return response.data;
}

export async function createVendorApi(vendorData) {
  const response = await authApi.post("/vendors", vendorData);
  return response.data;
}

export async function updateVendorApi(vendorId, vendorData) {
  const response = await authApi.patch(`/vendors/${vendorId}`, vendorData);
  return response.data;
}

export async function getVendorMenuApi(vendorId) {
  const response = await authApi.get(`/vendors/${vendorId}/menu`);
  return response.data;
}

export async function addMenuItemApi(vendorId, payload) {
  const response = await authApi.post(`/vendors/${vendorId}/menu`, payload);
  return response.data;
}

export async function updateMenuItemAvailabilityApi(vendorId, itemId, available) {
  const response = await authApi.patch(`/vendors/${vendorId}/menu/${itemId}`, { available });
  return response.data;
}

export async function deleteMenuItemApi(vendorId, itemId) {
  const response = await authApi.delete(`/vendors/${vendorId}/menu/${itemId}`);
  return response.data;
}

export async function getOrdersByVendorApi(vendorId) {
  const response = await authApi.get(`/orders/vendor/${vendorId}`);
  return response.data;
}

export async function getOrdersByCustomerApi(customerId) {
  const response = await authApi.get(`/orders/customer/${customerId}`);
  return response.data;
}

export async function verifyOrderPickupApi(scannedValue, expectedOrderId, pickupCode) {
  const response = await authApi.post("/orders/verify-pickup", {
    scannedValue,
    expectedOrderId,
    pickupCode
  });
  return response.data;
}

export async function importMediaFromUrlApi(payload) {
  const response = await authApi.post("/api/media/import-url", payload);
  return response.data;
}

export async function createReviewApi(payload) {
  const response = await authApi.post("/api/reviews", payload);
  return response.data;
}

export async function getReviewsByVendorApi(vendorId) {
  const response = await authApi.get(`/api/reviews/vendor/${vendorId}`);
  return response.data;
}

export async function getReviewsByCustomerApi(customerId) {
  const response = await authApi.get(`/api/reviews/customer/${customerId}`);
  return response.data;
}

export async function deleteReviewApi(reviewId) {
  const response = await authApi.delete(`/api/reviews/${reviewId}`);
  return response.data;
}

export async function placeOrderApi(orderData) {
  const response = await authApi.post("/orders", orderData);
  return response.data;
}

export async function updateOrderStatusByCustomerApi(customerId, status) {
  const response = await authApi.patch(`/orders/customer/${customerId}`, { status });
  return response.data;
}

export async function getVendorApplicationsApi() {
  const response = await authApi.get("/api/admin/vendor-applications");
  return response.data;
}

export async function getAdminOverviewApi() {
  const response = await authApi.get("/api/admin/overview");
  return response.data;
}

export async function getAdminPaymentsApi() {
  const response = await authApi.get("/api/admin/payments");
  return response.data;
}

export async function getAdminSettlementsApi() {
  const response = await authApi.get("/api/admin/settlements");
  return response.data;
}

export async function settleAdminVendorPayoutApi(vendorId) {
  const response = await authApi.patch(`/api/admin/settlements/${vendorId}/settle`);
  return response.data;
}

export async function getAdminPromosApi() {
  const response = await authApi.get("/api/admin/promos");
  return response.data;
}

export async function createAdminPromoApi(payload) {
  const response = await authApi.post("/api/admin/promos", payload);
  return response.data;
}

export async function updateAdminPromoApi(promoId, payload) {
  const response = await authApi.patch(`/api/admin/promos/${promoId}`, payload);
  return response.data;
}

export async function deleteAdminPromoApi(promoId) {
  const response = await authApi.delete(`/api/admin/promos/${promoId}`);
  return response.data;
}

export async function getAdminAdvertisingLeadsApi(status) {
  const response = await authApi.get("/api/admin/advertising-leads", {
    params: status ? { status } : undefined
  });
  return response.data;
}

export async function updateAdminAdvertisingLeadStatusApi(leadId, status) {
  const response = await authApi.patch(`/api/admin/advertising-leads/${leadId}`, { status });
  return response.data;
}

export async function getWalletSummaryApi() {
  const response = await authApi.get("/api/wallet");
  return response.data;
}

export async function getWalletTransactionsApi() {
  const response = await authApi.get("/api/wallet/transactions");
  return response.data;
}

export async function getWalletWithdrawalsApi() {
  const response = await authApi.get("/api/wallet/withdrawals");
  return response.data;
}

export async function createWalletWithdrawalApi(payload) {
  const response = await authApi.post("/api/wallet/withdrawals", payload);
  return response.data;
}

export async function updateVendorApplicationStatusApi(vendorId, status) {
  const response = await authApi.patch(`/api/admin/vendor-applications/${vendorId}/status`, { status });
  return response.data;
}

export async function createRefundRequestApi(payload) {
  const response = await authApi.post("/api/refunds", payload);
  return response.data;
}

export async function getRefundRequestsForCustomerApi(customerId) {
  const response = await authApi.get(`/api/refunds/customer/${customerId}`);
  return response.data;
}

export async function getAdminRefundRequestsApi(status) {
  const response = await authApi.get("/api/admin/refunds", {
    params: status ? { status } : undefined
  });
  return response.data;
}

export async function resolveRefundRequestApi(refundId, payload) {
  const response = await authApi.patch(`/api/admin/refunds/${refundId}`, payload);
  return response.data;
}

export async function getAdminCoinWithdrawalsApi(status) {
  const response = await authApi.get("/api/admin/coin-withdrawals", {
    params: status ? { status } : undefined
  });
  return response.data;
}

export async function resolveAdminCoinWithdrawalApi(withdrawalId, payload) {
  const response = await authApi.patch(`/api/admin/coin-withdrawals/${withdrawalId}`, payload);
  return response.data;
}
