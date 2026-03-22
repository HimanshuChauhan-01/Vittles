import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URLS } from "../config";

function createApiClient(baseURL) {
  const client = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      "Content-Type": "application/json"
    }
  });

  client.interceptors.request.use(
    async (config) => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        console.log("Backend API Error:", error.response.data);
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const authApi = createApiClient(API_URLS.AUTH);
export const notificationApi = createApiClient(API_URLS.NOTIFICATION);
