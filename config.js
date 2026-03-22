import { Platform } from "react-native";
import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra || Constants.manifest2?.extra || {};
const devMachineIp = extra.devMachineIp || "127.0.0.1";
const androidEmulatorHost = "10.0.2.2";
const defaultHost = Platform.OS === "android" ? androidEmulatorHost : devMachineIp;

const backendHost = extra.backendHost || defaultHost;
const paymentHost = extra.paymentHost || defaultHost;

const APP_API_BASE_URL = `http://${backendHost}:4000`;

export const API_URLS = {
  CUSTOMER: APP_API_BASE_URL,
  VENDOR: APP_API_BASE_URL,
  PAYMENT: `http://${paymentHost}:8089`,
  NOTIFICATION: APP_API_BASE_URL,
  AUTH: APP_API_BASE_URL
};
