'use client';

import { useEffect, useState } from 'react';

import ConfirmModal from '@/components/ConfirmModal';
import { Icons } from '@/config/icons';
import {
  getVisualsCacheRemainingLabel,
  isVisualsCacheExpired,
} from '@/lib/config/visuals.config';
import { VisualsCache } from '@/lib/types/visuals.types';

interface VisualsToolbarProps {
  cache: VisualsCache | null;
  isCached: boolean;
  loading: boolean;
  onRefresh: () => void;
}

export default function VisualsToolbar({
  cache,
  isCached,
  loading,
  onRefresh,
}: VisualsToolbarProps) {
  const [isRefreshConfirmOpen, setIsRefreshConfirmOpen] = useState(false);
  const [, setTick] = useState(0);

  const categoryCount = cache?.categories.length ?? 0;
  const subcategoryCount =
    cache?.categories.reduce(
      (sum, cat) => sum + (cat.subcategories?.length ?? 0),
      0
    ) ?? 0;
  const promptCount = cache?.prompts.length ?? 0;
  const isExpired = cache ? isVisualsCacheExpired(cache.fetchedAt) : false;
  const remainingLabel = cache
    ? getVisualsCacheRemainingLabel(cache.fetchedAt)
    : null;

  useEffect(() => {
    if (!cache) return;

    const interval = window.setInterval(() => {
      setTick((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [cache]);

  return (
    <>
      <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          {cache && (
            <div className="flex items-center gap-4 rounded-lg border border-primary/10 bg-white px-4 py-2 shadow-sm">
              <span className="flex items-center gap-1.5 font-body text-sm text-secondary">
                <Icons.categories size={14} className="text-accent" />
                <span className="font-semibold text-primary">{categoryCount}</span>
                <span>Categories</span>
              </span>
              <span className="h-4 w-px bg-primary/10" />
              <span className="flex items-center gap-1.5 font-body text-sm text-secondary">
                <Icons.cornerDownRight size={14} className="text-accent" />
                <span className="font-semibold text-primary">{subcategoryCount}</span>
                <span>Subcategories</span>
              </span>
              <span className="h-4 w-px bg-primary/10" />
              <span className="flex items-center gap-1.5 font-body text-sm text-secondary">
                <Icons.wand size={14} className="text-accent" />
                <span className="font-semibold text-primary">{promptCount}</span>
                <span>Prompts</span>
              </span>
            </div>
          )}

          {cache && (
            <div
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 font-body text-xs ${
                isExpired
                  ? 'bg-red-100 text-red-700'
                  : isCached
                  ? 'bg-secondary-50 text-secondary-700'
                  : 'bg-accent/10 text-accent'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isExpired ? 'bg-red-500' : isCached ? 'bg-secondary' : 'bg-accent'
                }`}
              />
              {isExpired
                ? 'Cache expired'
                : isCached
                ? `Cached · refreshes in ${remainingLabel}`
                : 'Live data'}
            </div>
          )}
        </div>

        <button
          onClick={() => setIsRefreshConfirmOpen(true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 font-body text-sm font-medium text-background shadow-sm transition-all duration-200 hover:bg-primary disabled:opacity-50"
          title="Fetch fresh data from Firestore"
        >
          <Icons.refresh size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <ConfirmModal
        isOpen={isRefreshConfirmOpen}
        onClose={() => setIsRefreshConfirmOpen(false)}
        onConfirm={() => {
          setIsRefreshConfirmOpen(false);
          onRefresh();
        }}
        title="Refresh visual data"
        message="This will fetch the latest categories, subcategories, and prompts from Firestore."
        confirmText="Refresh"
        cancelText="Keep current"
        type="info"
        isLoading={loading}
      />
    </>
  );
}
