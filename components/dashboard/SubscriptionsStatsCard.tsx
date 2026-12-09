'use client';

import { useState } from 'react';
import { Icons } from '@/config/icons';
import { DashboardStats } from '@/lib/types/dashboard.types';
import StatRow from './shared/StatRow';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface SubscriptionsStatsCardProps {
  subscriptionPlans: DashboardStats['subscriptionPlans'];
  userSubscriptions: DashboardStats['userSubscriptions'];
  onLoadSubscriptions: () => Promise<{
    subscriptionPlans: DashboardStats['subscriptionPlans'];
    userSubscriptions: DashboardStats['userSubscriptions'];
  }>;
}

export default function SubscriptionsStatsCard({
  subscriptionPlans: initialPlans,
  userSubscriptions: initialUserSubs,
  onLoadSubscriptions,
}: SubscriptionsStatsCardProps) {
  const [subscriptionPlans, setSubscriptionPlans] = useState(initialPlans);
  const [userSubscriptions, setUserSubscriptions] = useState(initialUserSubs);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleLoadSubscriptions = async () => {
    if (isLoaded) return; // Already loaded
    
    try {
      setIsLoading(true);
      const data = await onLoadSubscriptions();
      setSubscriptionPlans(data.subscriptionPlans);
      setUserSubscriptions(data.userSubscriptions);
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-primary/10 p-4 md:p-6">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-primary/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-accent/20 rounded-lg flex items-center justify-center">
            <Icons.subscriptionPlan size={20} className="md:w-6 md:h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-primary font-heading">
              Subscriptions
            </h2>
            <p className="text-xs text-secondary">
              Plans: {subscriptionPlans.total} • Active: {subscriptionPlans.active}
            </p>
          </div>
        </div>
        {!isLoaded && (
          <button
            onClick={handleLoadSubscriptions}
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
                <span>Load Details</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Content Area */}
      {!isLoaded ? (
        // Show skeleton loaders when data not loaded
        <div className="space-y-0 border border-primary/10 rounded-lg overflow-hidden">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className={`px-4 py-3 transition-colors ${
                index % 2 === 0 ? 'bg-white' : 'bg-background'
              }`}
            >
              <div className="flex items-center justify-between">
                <Skeleton width="40%" height={12} />
                <Skeleton width="20%" height={18} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Show actual data when loaded
        <div className="space-y-0 border border-primary/10 rounded-lg overflow-hidden">
          <StatRow label="Total Plans" value={subscriptionPlans.total} isAlternate={false} />
          <StatRow label="Active Plans" value={subscriptionPlans.active} isAlternate={true} />
          <StatRow label="User Subscriptions" value={userSubscriptions.total} isAlternate={false} />
          <StatRow
            label="Active / Expired"
            value={`${userSubscriptions.active} / ${userSubscriptions.expired}`}
            isAlternate={true}
          />
        </div>
      )}
    </div>
  );
}
