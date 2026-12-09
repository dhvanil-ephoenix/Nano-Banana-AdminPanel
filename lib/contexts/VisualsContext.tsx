'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { VisualsCache, VisualsContextType } from '@/lib/types/visuals.types';
import { getAllCategories } from '@/lib/services/category.service';
import { getAllPrompts } from '@/lib/services/prompt.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { isVisualsCacheExpired } from '@/lib/config/visuals.config';

const VisualsContext = createContext<VisualsContextType | undefined>(undefined);
const VISUALS_CACHE_STORAGE_KEY = 'visuals-cache-v1';

let visualsMemoryCache: VisualsCache | null = null;

function readPersistedVisualsCache(): VisualsCache | null {
  if (visualsMemoryCache && !isVisualsCacheExpired(visualsMemoryCache.fetchedAt)) {
    return visualsMemoryCache;
  }

  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(VISUALS_CACHE_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as VisualsCache;
    if (!parsed?.fetchedAt || isVisualsCacheExpired(parsed.fetchedAt)) {
      window.sessionStorage.removeItem(VISUALS_CACHE_STORAGE_KEY);
      return null;
    }

    visualsMemoryCache = parsed;
    return parsed;
  } catch {
    window.sessionStorage.removeItem(VISUALS_CACHE_STORAGE_KEY);
    return null;
  }
}

function persistVisualsCache(nextCache: VisualsCache | null) {
  visualsMemoryCache = nextCache;

  if (typeof window === 'undefined') {
    return;
  }

  if (!nextCache) {
    window.sessionStorage.removeItem(VISUALS_CACHE_STORAGE_KEY);
    return;
  }

  window.sessionStorage.setItem(
    VISUALS_CACHE_STORAGE_KEY,
    JSON.stringify(nextCache)
  );
}

export function VisualsProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();

  const [cache, setCache] = useState<VisualsCache | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFetched, setIsFetched] = useState(false);
  const [hasHydratedCache, setHasHydratedCache] = useState(false);

  // ---- derived flag: is the current data actually from cache? ----
  const isCached =
    isFetched && cache !== null && !isVisualsCacheExpired(cache.fetchedAt);

  // ---- core fetch logic ----
  const _doFetch = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch in parallel:
      //  · getAllCategories(includeDeleted=false, includeInactive=false)
      //    returns only active, non-deleted categories, each with subcategories
      //    ordered by `order` asc (handled by the service layer).
      //  · getAllPrompts(includeDeleted=false)
      //    returns flat list ordered by `createdAt` desc.
      const [categories, prompts] = await Promise.all([
        getAllCategories(false, true),
        getAllPrompts(false),
      ]);

      const nextCache = { categories, prompts, fetchedAt: Date.now() };
      setCache(nextCache);
      persistVisualsCache(nextCache);
      setIsFetched(true);
    } catch (err) {
      console.error('[VisualsContext] Error fetching data:', err);
      setError('Failed to load visualization data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * fetchData — safe to call on every page visit.
   * Only performs a Firestore read when:
   *   1. Data has never been fetched, OR
   *   2. The cached data has expired (TTL check via isVisualsCacheExpired).
   */
  const fetchData = useCallback(async () => {
    if (!user || !hasHydratedCache) return;

    // Serve from cache if still valid
    if (isFetched && cache && !isVisualsCacheExpired(cache.fetchedAt)) {
      return;
    }

    await _doFetch();
  }, [user, hasHydratedCache, isFetched, cache, _doFetch]);

  /**
   * refetch — ignores cache, always performs a fresh Firestore read.
   * Called by the manual Refresh button on the visualizer page.
   */
  const refetch = useCallback(async () => {
    if (!user) return;
    setIsFetched(false);
    await _doFetch();
  }, [user, _doFetch]);

  /**
   * clearCache — resets state without re-fetching.
   * Called on user logout so data doesn't persist across sessions.
   */
  const clearCache = useCallback(() => {
    setCache(null);
    setIsFetched(false);
    setError(null);
    persistVisualsCache(null);
  }, []);

  useEffect(() => {
    const persistedCache = readPersistedVisualsCache();
    if (persistedCache) {
      setCache(persistedCache);
      setIsFetched(true);
    }
    setHasHydratedCache(true);
  }, []);

  // ---- auth-aware lifecycle (mirrors AppSettingsContext pattern) ----
  useEffect(() => {
    // Wait for auth module to finish loading
    if (authLoading) return;

    // Clear cache when user logs out
    if (!user && isFetched) {
      clearCache();
    }
  }, [user, authLoading, isFetched, clearCache]);

  return (
    <VisualsContext.Provider
      value={{
        cache,
        loading,
        error,
        isCached,
        fetchData,
        refetch,
        clearCache,
      }}
    >
      {children}
    </VisualsContext.Provider>
  );
}

export function useVisuals(): VisualsContextType {
  const context = useContext(VisualsContext);
  if (context === undefined) {
    throw new Error('useVisuals must be used within a VisualsProvider');
  }
  return context;
}
