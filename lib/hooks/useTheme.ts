import { useEffect, useRef, useCallback, useState } from 'react';
import { getActiveColors } from '@/lib/services/theme.service';
import { applyTheme } from '@/lib/utils/theme.utils';

/**
 * Hook to load and apply theme from Firebase
 * Optimized to prevent excessive re-renders and Firebase reads
 */
export function useTheme() {
  const isLoadingRef = useRef(false);
  const hasLoadedRef = useRef(false);
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [accentColor, setAccentColor] = useState<string>('#FFB22C'); // Default fallback

  const loadTheme = useCallback(async () => {
    // Prevent multiple simultaneous fetches
    if (isLoadingRef.current) {
      return;
    }

    try {
      isLoadingRef.current = true;
      const colors = await getActiveColors();

      if (colors) {
        applyTheme(colors);
        setAccentColor(colors.accent);
        hasLoadedRef.current = true;
        setThemeLoaded(true);
      } else {
        // If no colors found, still mark as loaded to show content
        setThemeLoaded(true);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
      // Even on error, mark as loaded to show content
      setThemeLoaded(true);
    } finally {
      isLoadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    // Only load once on mount
    if (!hasLoadedRef.current) {
      loadTheme();
    }
  }, [loadTheme]);

  return {
    themeLoaded,
    accentColor,
    refreshTheme: loadTheme,
  };
}
