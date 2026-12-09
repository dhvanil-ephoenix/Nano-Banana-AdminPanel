'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { AppSettings } from '@/lib/types/app-settings.types';
import { getAppSettings, initializeAppSettings } from '@/lib/services/app-settings.service';
import { useAuth } from '@/lib/hooks/useAuth';

interface AppSettingsContextType {
  settings: AppSettings | null;
  loading: boolean;
  error: string | null;
  fetchSettings: () => Promise<void>;
  updateLocalSettings: (newSettings: Partial<AppSettings>) => void;
  clearCache: () => void;
  refetch: () => Promise<void>;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFetched, setIsFetched] = useState(false);

  const fetchSettings = useCallback(async () => {
    // Only fetch if user is authenticated
    if (!user) {
      return;
    }

    // If already fetched and not loading, return cached data
    if (isFetched && settings && !loading) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      await initializeAppSettings();
      const data = await getAppSettings();
      
      if (data) {
        setSettings(data);
        setIsFetched(true);
      }
    } catch (err) {
      console.error('Error fetching app settings:', err);
      setError('Failed to load app settings');
    } finally {
      setLoading(false);
    }
  }, [user, isFetched, settings, loading]);

  // Update local settings without refetching
  const updateLocalSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      if (!prev) return null;
      return { ...prev, ...newSettings };
    });
  }, []);

  // Clear cache and force refetch
  const clearCache = useCallback(() => {
    setSettings(null);
    setIsFetched(false);
    setError(null);
  }, []);

  // Force refetch - always fetches fresh data (only if authenticated)
  const refetch = useCallback(async () => {
    // Only fetch if user is authenticated
    if (!user) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      await initializeAppSettings();
      const data = await getAppSettings();
      
      if (data) {
        setSettings(data);
        setIsFetched(true);
      }
    } catch (err) {
      console.error('Error refetching app settings:', err);
      setError('Failed to load app settings');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Auto-fetch on mount ONLY if user is authenticated
  useEffect(() => {
    // Wait for auth to load
    if (authLoading) {
      return;
    }

    // Only fetch if user is authenticated and not already fetched
    if (user && !isFetched && !loading) {
      fetchSettings();
    }

    // Clear settings if user logs out
    if (!user && isFetched) {
      clearCache();
    }
  }, [user, authLoading, isFetched, loading, fetchSettings, clearCache]);

  return (
    <AppSettingsContext.Provider
      value={{
        settings,
        loading,
        error,
        fetchSettings,
        updateLocalSettings,
        clearCache,
        refetch,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (context === undefined) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return context;
}
