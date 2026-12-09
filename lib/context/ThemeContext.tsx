'use client';

import { createContext, useContext, ReactNode, useMemo } from 'react';
import { useTheme } from '@/lib/hooks/useTheme';

interface ThemeContextType {
  themeLoaded: boolean;
  accentColor: string;
  refreshTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { themeLoaded, accentColor, refreshTheme } = useTheme();

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    themeLoaded,
    accentColor,
    refreshTheme,
  }), [themeLoaded, accentColor, refreshTheme]);

  // Show blank screen until theme is loaded
  if (!themeLoaded) {
    return (
      <div className="fixed inset-0 bg-background"></div>
    );
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}
