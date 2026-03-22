import { notificationApi } from "../backendApi";

export async function getNotificationsApi(userId, limit = 20) {
  const response = await notificationApi.get(`/api/notifications/user/${userId}`, {
    params: { limit }
  });
  return response.data;
}

export async function getVendorNotificationsApi(vendorId, limit = 20) {
  const response = await notificationApi.get(`/api/notifications/vendor/${vendorId}`, {
    params: { limit }
  });
  return response.data;
}

export async function markNotificationReadApi(notificationId) {
  const response = await notificationApi.patch(`/api/notifications/${notificationId}/read`);
  return response.data;
}

export async function deleteNotificationApiCall(notificationId) {
  const response = await notificationApi.delete(`/api/notifications/${notificationId}`);
  return response.data;
}

export async function clearAllNotificationsApi(userId) {
  const response = await notificationApi.delete(`/api/notifications/user/${userId}/all`);
  return response.data;
}

export async function clearAllVendorNotificationsApi(vendorId) {
  const response = await notificationApi.delete(`/api/notifications/vendor/${vendorId}/all`);
  return response.data;
}
