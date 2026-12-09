'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/config/icons';
import { DashboardStats, RecentItem } from '@/lib/types/dashboard.types';
import RecentItemsList from './shared/RecentItemsList';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface RecentCategoriesCardProps {
  stats: DashboardStats['categories'];
  onLoadCategories: () => Promise<RecentItem[]>;
}

export default function RecentCategoriesCard({
  stats,
  onLoadCategories,
}: RecentCategoriesCardProps) {
  const router = useRouter();
  const [recentCategories, setRecentCategories] = useState<RecentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleLoadCategories = async () => {
    if (isLoaded) return; // Already loaded
    
    try {
      setIsLoading(true);
      const categories = await onLoadCategories();
      setRecentCategories(categories);
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-primary/10 p-4 md:p-6">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-primary/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-secondary/20 rounded-lg flex items-center justify-center">
            <Icons.categories size={20} className="md:w-6 md:h-6 text-secondary" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-primary font-heading">
              Recent Categories
            </h2>
            <p className="text-xs text-secondary">
              Total: {stats.total} • Subcategories: {stats.subcategories}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isLoaded && (
            <button
              onClick={handleLoadCategories}
              disabled={isLoading}
              className="px-3 py-1.5 text-sm text-white bg-accent hover:bg-accent/90 rounded-lg font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <Icons.download size={16} />
                  <span>Load Category Data</span>
                </>
              )}
            </button>
          )}
          <button
            onClick={() => router.push('/categories')}
            className="px-3 py-1.5 text-sm text-white bg-secondary hover:bg-secondary/90 rounded-lg font-medium transition-all cursor-pointer"
          >
            View All
          </button>
        </div>
      </div>

      {/* Content Area */}
      {!isLoaded ? (
        // Show skeleton loaders when data not loaded
        <div className="space-y-0 border border-primary/10 rounded-lg overflow-hidden">
          {[...Array(5)].map((_, index) => (
            <div
              key={index}
              className={`flex items-center justify-between px-4 py-3 ${
                index % 2 === 0 ? 'bg-white' : 'bg-background'
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                <Skeleton width={40} height={40} borderRadius={8} />
                <div className="flex-1">
                  <Skeleton width="60%" height={14} />
                  <Skeleton width="80%" height={12} style={{ marginTop: 4 }} />
                  <Skeleton width="40%" height={10} style={{ marginTop: 4 }} />
                </div>
              </div>
              <Skeleton width={32} height={32} borderRadius={8} />
            </div>
          ))}
        </div>
      ) : (
        // Show actual data when loaded
        <RecentItemsList
          items={recentCategories}
          emptyMessage="No categories yet"
          viewRoute="/categories/view"
          iconType="category"
        />
      )}
    </div>
  );
}
