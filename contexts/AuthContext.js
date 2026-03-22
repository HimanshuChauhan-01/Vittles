import React, { createContext, useState, useContext, useEffect } from 'react';
import { authApi } from '../services/backendApi';
import {
  fetchCurrentUserProfile,
  loginUser,
  verifySignupOtpApi,
  resendSignupOtpApi,
  signupUser,
  persistSession,
  clearSession,
  requestAccountDeletionApi,
} from '../services/api/authService';
import { getAllVendorsApi, getMyVendorApi } from '../services/api/vendorService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [vendorList, setVendorList] = useState([]);
  const [currentVendor, setCurrentVendor] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const minLoadTime = new Promise(resolve => setTimeout(resolve, 250));
        const storedUser = await checkStoredUser();
        const activeUser = storedUser ? (await refreshCurrentUser()) || storedUser : null;
        await Promise.all([
          loadVendors(activeUser),
          activeUser ? loadCurrentVendor() : Promise.resolve(null),
          minLoadTime
        ]);
      } catch (e) {
        console.error("Auth initialization failed:", e);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const loadVendors = async (targetUser = user) => {
    try {
      const data = await getAllVendorsApi(targetUser?.institution || "");
      setVendorList(Array.isArray(data) ? data : []);
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.log('Vendor fetch error:', err);
      return [];
    }
  };

  const loadCurrentVendor = async () => {
    try {
      const data = await getMyVendorApi();
      setCurrentVendor(data || null);
      return data || null;
    } catch (err) {
      if (err?.response?.status !== 401) {
        console.log('My vendor fetch error:', err?.response?.data || err?.message || err);
      }
      setCurrentVendor(null);
      return null;
    }
  };

  const isVendor = currentVendor?.status === "approved";
  const vendorApplicationStatus = currentVendor?.status || null;
  const isAdmin = user?.role === "admin";

  const checkStoredUser = async () => {
    try {
      const [storedToken, storedUser] = await Promise.all([
        AsyncStorage.getItem('token'),
        AsyncStorage.getItem('user'),
      ]);

      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        authApi.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        return parsedUser;
      }
      return null;
    } catch (err) {
      console.error('Token/User check failed:', err.message);
      await clearStorage();
      return null;
    }
  };

  const clearStorage = async () => {
    try {
      setToken(null);
      setUser(null);
      setCurrentVendor(null);
      await clearSession();
      delete authApi.defaults.headers.common['Authorization'];
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  };

  const refreshCurrentUser = async () => {
    try {
      const currentUser = await fetchCurrentUserProfile();
      if (currentUser) {
        const currentToken = token || await AsyncStorage.getItem('token');
        setUser(currentUser);
        await persistSession({ token: currentToken, user: currentUser });
      }
      return currentUser;
    } catch (error) {
      console.log('Current user refresh failed:', error?.response?.data || error?.message || error);
      return null;
    }
  };

  const login = async (email, password) => {
    try {
      const { user, token, recoveredDeletedAccount } = await loginUser(email, password);

      if (!token || !user) {
        console.error('Login response missing user or token');
        return {
          success: false,
          error: 'Invalid login response from server',
        };
      }

      // Save to state and storage
      setUser(user);
      setToken(token);
      authApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      await persistSession({ token, user });
      await Promise.all([loadCurrentVendor(), loadVendors(user)]);

      return { success: true, user, token, recoveredDeletedAccount: Boolean(recoveredDeletedAccount) };
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      const validationMessage = err.response?.data?.errors?.[0]?.message;
      const networkMessage =
        err.message === 'Network Error'
          ? 'Cannot reach backend. If you are using a real phone, localhost will not work.'
          : null;
      return {
        success: false,
        error:
          validationMessage ||
          networkMessage ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Login failed',
      };
    }
  };

  const register = async (name, email, password, institution) => {
    try {
      const response = await signupUser(name, email, password, institution);

      return {
        success: true,
        verificationRequired: Boolean(response?.verificationRequired),
        email: response?.email || email,
        message: response?.message || 'Registration successful',
      };
    } catch (err) {
      console.error('Registration error:', err.response?.data || err.message);
      const validationMessage = err.response?.data?.errors?.[0]?.message;
      const networkMessage =
        err.message === 'Network Error'
          ? 'Cannot reach backend. If you are using a real phone, localhost will not work.'
          : null;
      return {
        success: false,
        error:
          validationMessage ||
          networkMessage ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Registration failed',
      };
    }
  };

  const verifySignupOtp = async (email, otp) => {
    try {
      const { user, token } = await verifySignupOtpApi(email, otp);

      if (!token || !user) {
        return {
          success: false,
          error: 'Invalid OTP verification response from server',
        };
      }

      setUser(user);
      setToken(token);
      authApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      await persistSession({ token, user });
      await Promise.all([loadCurrentVendor(), loadVendors(user)]);

      return { success: true, user, token };
    } catch (err) {
      console.error('Signup OTP verification error:', err.response?.data || err.message);
      const validationMessage = err.response?.data?.errors?.[0]?.message;
      return {
        success: false,
        error:
          validationMessage ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          'OTP verification failed',
      };
    }
  };

  const resendSignupOtp = async (email) => {
    try {
      const response = await resendSignupOtpApi(email);
      return {
        success: true,
        message: response?.message || 'A new verification code has been sent',
      };
    } catch (err) {
      console.error('Resend signup OTP error:', err.response?.data || err.message);
      const validationMessage = err.response?.data?.errors?.[0]?.message;
      return {
        success: false,
        error:
          validationMessage ||
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Could not resend OTP',
      };
    }
  };

  const logout = async () => {
    await clearStorage();
  };

  const requestAccountDeletion = async () => {
    const response = await requestAccountDeletionApi();
    if (response?.user) {
      setUser(response.user);
      const currentToken = token || await AsyncStorage.getItem('token');
      if (currentToken) {
        await persistSession({ token: currentToken, user: response.user });
      }
    }
    return response;
  };

  useEffect(() => {
    loadVendors();
  }, [user?.institution]);

  const value = {
    user,
    token,
    login,
    register,
    verifySignupOtp,
    resendSignupOtp,
    logout,
    requestAccountDeletion,
    isLoading,

    // Vendor
    vendorList,
    currentVendor,
    isVendor,
    isAdmin,
    vendorApplicationStatus,
    refreshVendors: loadVendors,
    refreshCurrentVendor: loadCurrentVendor,
    refreshCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
