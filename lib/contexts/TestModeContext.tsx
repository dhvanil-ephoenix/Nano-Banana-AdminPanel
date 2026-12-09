'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, ReactNode } from 'react';
import { getTestUserIds } from '@/lib/services/user.service';

const STORAGE_KEY = 'admin_test_mode';

interface TestModeContextType {
  isTestMode: boolean;
  setTestMode: (value: boolean) => void;
  toggleTestMode: () => void;
  testUserIds: Set<string>;
  isLoadingTestUserIds: boolean;
  refreshTestUserIds: () => Promise<void>;
}

const TestModeContext = createContext<TestModeContextType | undefined>(undefined);

export function TestModeProvider({ children }: { children: ReactNode }) {
  // Test Mode is OFF by default (test data hidden) until an admin explicitly turns it on
  const [isTestMode, setIsTestMode] = useState(false);
  const [testUserIds, setTestUserIds] = useState<Set<string>>(new Set());
  const [isLoadingTestUserIds, setIsLoadingTestUserIds] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'true') {
        setIsTestMode(true);
      }
    }
  }, []);

  const refreshTestUserIds = useCallback(async () => {
    try {
      setIsLoadingTestUserIds(true);
      const ids = await getTestUserIds();
      setTestUserIds(ids);
    } catch (error) {
      console.error('Error loading test user ids:', error);
    } finally {
      setIsLoadingTestUserIds(false);
    }
  }, []);

  useEffect(() => {
    refreshTestUserIds();
  }, [refreshTestUserIds]);

  const setTestMode = useCallback((value: boolean) => {
    setIsTestMode(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, String(value));
    }
  }, []);

  const toggleTestMode = useCallback(() => {
    setTestMode(!isTestMode);
  }, [isTestMode, setTestMode]);

  const contextValue = useMemo(() => ({
    isTestMode,
    setTestMode,
    toggleTestMode,
    testUserIds,
    isLoadingTestUserIds,
    refreshTestUserIds,
  }), [isTestMode, setTestMode, toggleTestMode, testUserIds, isLoadingTestUserIds, refreshTestUserIds]);

  return (
    <TestModeContext.Provider value={contextValue}>
      {children}
    </TestModeContext.Provider>
  );
}

export function useTestModeContext() {
  const context = useContext(TestModeContext);
  if (context === undefined) {
    throw new Error('useTestModeContext must be used within a TestModeProvider');
  }
  return context;
}
