import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastAndroid, Platform, Alert } from 'react-native';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const storageKey = user?.id ? `user_wishlist_${user.id}` : 'user_wishlist_guest';

    // Load wishlist from storage on mount
    useEffect(() => {
        loadWishlist();
    }, [storageKey, user?.institution]);

    const loadWishlist = async () => {
        try {
            const storedWishlist = await AsyncStorage.getItem(storageKey);
            if (storedWishlist) {
                const parsedWishlist = JSON.parse(storedWishlist);
                const filteredWishlist = Array.isArray(parsedWishlist)
                    ? parsedWishlist.filter(item => !user?.institution || item.university === user.institution)
                    : [];
                setWishlist(filteredWishlist);
                if (filteredWishlist.length !== parsedWishlist.length) {
                    await AsyncStorage.setItem(storageKey, JSON.stringify(filteredWishlist));
                }
            } else {
                setWishlist([]);
            }
        } catch (error) {
            console.error('Failed to load wishlist:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveWishlist = async (newWishlist) => {
        try {
            await AsyncStorage.setItem(storageKey, JSON.stringify(newWishlist));
        } catch (error) {
            console.error('Failed to save wishlist:', error);
        }
    };

    const addToWishlist = async (restaurant) => {
        if (user?.institution && restaurant?.university && restaurant.university !== user.institution) {
            Alert.alert("Campus restricted", "You can only save restaurants from your selected college or university.");
            return;
        }

        // Avoid duplicates
        if (wishlist.some(item => item.id === restaurant.id)) return;

        const newWishlist = [...wishlist, restaurant];
        setWishlist(newWishlist);
        saveWishlist(newWishlist);

        if (Platform.OS === 'android') {
            ToastAndroid.show(`${restaurant.name} added to favorites!`, ToastAndroid.SHORT);
        }
    };

    const removeFromWishlist = async (restaurantId) => {
        const newWishlist = wishlist.filter(item => item.id !== restaurantId);
        setWishlist(newWishlist);
        saveWishlist(newWishlist);

        if (Platform.OS === 'android') {
            ToastAndroid.show('Removed from favorites', ToastAndroid.SHORT);
        }
    };

    const toggleWishlist = (restaurant) => {
        if (isInWishlist(restaurant.id)) {
            removeFromWishlist(restaurant.id);
        } else {
            addToWishlist(restaurant);
        }
    };

    const isInWishlist = (restaurantId) => {
        return wishlist.some(item => item.id === restaurantId);
    };

    return (
        <WishlistContext.Provider value={{
            wishlist,
            isLoading: loading,
            addToWishlist,
            removeFromWishlist,
            toggleWishlist,
            isInWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
};
