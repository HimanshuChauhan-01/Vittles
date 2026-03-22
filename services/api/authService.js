import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi } from "../backendApi";

export async function loginUser(email, password) {
  const response = await authApi.post("/api/auth/login", { email, password });
  return response.data;
}

export async function signupUser(name, email, password, institution) {
  const response = await authApi.post("/api/auth/signup", { name, email, password, institution });
  return response.data;
}

export async function verifySignupOtpApi(email, otp) {
  const response = await authApi.post("/api/auth/signup/verify-otp", { email, otp });
  return response.data;
}

export async function resendSignupOtpApi(email) {
  const response = await authApi.post("/api/auth/signup/resend-otp", { email });
  return response.data;
}

export async function getInstitutionsApi() {
  const response = await authApi.get("/api/meta/institutions");
  return response.data;
}

export async function getPublicPromosApi() {
  const response = await authApi.get("/api/meta/promos");
  return response.data;
}

export async function trackPromoImpressionsApi(ids) {
  const response = await authApi.post("/api/meta/promos/impressions", { ids });
  return response.data;
}

export async function trackPromoClickApi(promoId) {
  const response = await authApi.post(`/api/meta/promos/${promoId}/click`);
  return response.data;
}

export async function createAdvertisingLeadApi(payload) {
  const response = await authApi.post("/api/advertising/leads", payload);
  return response.data;
}

export async function fetchCurrentUserProfile() {
  const response = await authApi.get("/api/user/me");
  return response.data;
}

export async function requestAccountDeletionApi() {
  const response = await authApi.post("/api/user/me/delete-request");
  return response.data;
}

export async function requestPasswordResetEmail(email) {
  const response = await authApi.post("/api/auth/forgot-password", { email });
  return response.data;
}

export async function verifyPasswordResetOtpApi(email, otp) {
  const response = await authApi.post("/api/auth/forgot-password/verify-otp", {
    email,
    otp
  });
  return response.data;
}

export async function resetPasswordWithOtp(email, otp, newPassword) {
  const response = await authApi.post("/api/auth/reset-password", {
    email,
    otp,
    newPassword
  });
  return response.data;
}

export async function persistSession({ token, user }) {
  await AsyncStorage.setItem("token", token);
  await AsyncStorage.setItem("user", JSON.stringify(user));
  if (user?.id != null) {
    await AsyncStorage.setItem("userId", String(user.id));
  }
}

export async function clearSession() {
  await AsyncStorage.multiRemove(["token", "user", "userId"]);
}
