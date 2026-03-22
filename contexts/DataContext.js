import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getNotifications, getVendorNotifications } from '../api';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { user, isVendor, currentVendor } = useAuth();
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({});

  const refreshNotifications = useCallback(async () => {
    const notificationOwnerId = isVendor ? currentVendor?.id : user?.id;

    if (!notificationOwnerId) {
      setNotifications([]);
      return;
    }

    try {
      setLoading(true);
      const nextNotifications = isVendor
        ? await getVendorNotifications(notificationOwnerId, 20)
        : await getNotifications(notificationOwnerId, 20);
      setNotifications(Array.isArray(nextNotifications) ? nextNotifications : []);
    } catch (error) {
      console.error('Error updating notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [currentVendor?.id, isVendor, user?.id]);

  const markNotificationAsRead = (notificationId) => {
    setNotifications(prevData =>
      prevData.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const value = useMemo(() => ({
    userData: user || null,
    currentVendor,
    isVendor,
    stats,
    menuItems: [],
    recentOrders: [],
    favoriteRestaurants: [],
    notifications,
    loading,
    updateUserData: async () => {},
    updateStats: (newStats) => setStats(prev => ({ ...prev, ...newStats })),
    markNotificationAsRead,
    refreshNotifications,
  }), [user, currentVendor, isVendor, stats, notifications, loading, refreshNotifications]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
