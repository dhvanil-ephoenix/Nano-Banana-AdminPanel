'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { getUserById } from '@/lib/services/user.service';
import { getAllUsers } from '@/lib/services/user.service';
import { getAllCategories } from '@/lib/services/category.service';
import { getAllPrompts } from '@/lib/services/prompt.service';
import { getAllSubscriptionPlans } from '@/lib/services/subscription-plan.service';
import { getAllUserSubscriptions } from '@/lib/services/user-subscription.service';
import { getAllFeedback } from '@/lib/services/feedback.service';
import { getAppSettings } from '@/lib/services/app-settings.service';
import { getAllCountries } from '@/lib/services/country.service';
import { getAllUserGenerations } from '@/lib/services/user-generation.service';
import { getImageUrl } from '@/lib/utils/image.utils';
import { useTestModeFilter } from '@/lib/hooks/useTestModeFilter';
import {
  processUserLoginData,
  processCategorySearchData,
  processPromptsAnalyticsData,
  processGenerationData,
} from '@/lib/utils/dashboardChartUtils';
import { DashboardStats, RecentItem } from '@/lib/types/dashboard.types';

// Component imports
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import DashboardErrorMessage from '@/components/dashboard/DashboardErrorMessage';
import QuickActionsCard from '@/components/dashboard/QuickActionsCard';
import DashboardCharts from '@/components/dashboard/DashboardCharts';
import RecentUsersCard from '@/components/dashboard/RecentUsersCard';
import RecentCategoriesCard from '@/components/dashboard/RecentCategoriesCard';
import RecentPromptsCard from '@/components/dashboard/RecentPromptsCard';
import RecentFeedbackCard from '@/components/dashboard/RecentFeedbackCard';
import SubscriptionsStatsCard from '@/components/dashboard/SubscriptionsStatsCard';
import CountriesAppInfoCard from '@/components/dashboard/CountriesAppInfoCard';

export default function DashboardPage() {
  const { filterTestUsers } = useTestModeFilter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    users: { total: 0, google: 0, apple: 0, activeToday: 0 },
    categories: { total: 0, subcategories: 0, totalSearches: 0 },
    prompts: { total: 0, trending: 0, totalLikes: 0, totalSearches: 0 },
    subscriptionPlans: { total: 0, active: 0 },
    userSubscriptions: { total: 0, active: 0, expired: 0 },
    feedback: { total: 0, averageRating: 0, fiveStars: 0, oneStar: 0 },
    countries: { total: 0, withCategories: 0 },
    appSettings: { minimumVersion: '', liveVersion: '', languagesCount: 0 },
  });

  // Helper function to safely fetch user name with validation
  const fetchUserName = async (userId: string | undefined | null): Promise<string> => {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      return 'Unknown';
    }

    try {
      const user = await getUserById(userId);
      return user?.name || user?.email || 'Unknown';
    } catch (err) {
      console.error('Error fetching user:', err);
      return 'Unknown';
    }
  };

  // Function to load recent users on demand
  const loadRecentUsers = async (): Promise<RecentItem[]> => {
    try {
      const users = filterTestUsers(await getAllUsers(), (u) => u.id);

      const sortedUsers = [...users]
        .sort((a, b) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        })
        .slice(0, 5)
        .map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          imageUrl: getImageUrl(user.image) || '',
          createdAt: user.createdAt?.toDate ? user.createdAt.toDate() : new Date(),
          additionalInfo: user.provider,
        }));
      
      return sortedUsers;
    } catch (error) {
      console.error('Error loading recent users:', error);
      return [];
    }
  };

  // Function to load recent categories on demand
  const loadRecentCategories = async (): Promise<RecentItem[]> => {
    try {
      const categories = await getAllCategories();
      
      const sortedCategories = [...categories]
        .sort((a, b) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        })
        .slice(0, 5);

      const categoriesWithCreator = await Promise.all(
        sortedCategories.map(async (cat) => {
          const creatorName = await fetchUserName(cat.createdBy);
          return {
            id: cat.id,
            name: cat.name,
            imageUrl: getImageUrl(cat.image) || '',
            createdAt: cat.createdAt?.toDate ? cat.createdAt.toDate() : new Date(),
            additionalInfo: `By ${creatorName} • ${cat.subcategories?.length || 0} subcategories`,
          };
        })
      );
      
      return categoriesWithCreator;
    } catch (error) {
      console.error('Error loading recent categories:', error);
      return [];
    }
  };

  // Function to load recent prompts on demand
  const loadRecentPrompts = async (): Promise<RecentItem[]> => {
    try {
      const prompts = await getAllPrompts();
      
      const sortedPrompts = [...prompts]
        .sort((a, b) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        })
        .slice(0, 5);

      const promptsWithCreator = await Promise.all(
        sortedPrompts.map(async (prompt) => {
          const creatorName = await fetchUserName(prompt.createdBy);
          return {
            id: prompt.id,
            name: prompt.title,
            imageUrl: getImageUrl(prompt.image) || '',
            createdAt: prompt.createdAt?.toDate ? prompt.createdAt.toDate() : new Date(),
            additionalInfo: `By ${creatorName} • ${prompt.likesCount || 0} likes`,
          };
        })
      );
      
      return promptsWithCreator;
    } catch (error) {
      console.error('Error loading recent prompts:', error);
      return [];
    }
  };

  // Function to load recent feedback on demand
  const loadRecentFeedback = async (): Promise<RecentItem[]> => {
    try {
      const feedback = filterTestUsers(await getAllFeedback(), (fb) => fb.userId);

      const sortedFeedback = [...feedback]
        .sort((a, b) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        })
        .slice(0, 5);

      const feedbackWithUser = await Promise.all(
        sortedFeedback.map(async (fb) => {
          const userName = await fetchUserName(fb.userId);
          return {
            id: fb.id,
            name: fb.message.substring(0, 50) + (fb.message.length > 50 ? '...' : ''),
            createdAt: fb.createdAt?.toDate ? fb.createdAt.toDate() : new Date(),
            additionalInfo: `By ${userName} • ${fb.rating}`,
            rating: fb.rating,
          };
        })
      );
      
      return feedbackWithUser;
    } catch (error) {
      console.error('Error loading recent feedback:', error);
      return [];
    }
  };

  // Function to load subscription details on demand
  const loadSubscriptionDetails = async () => {
    try {
      const [plans, allSubscriptions] = await Promise.all([
        getAllSubscriptionPlans(),
        getAllUserSubscriptions(),
      ]);
      const subscriptions = filterTestUsers(allSubscriptions, (s) => s.userId);

      const plansStats = {
        total: plans.length,
        active: plans.filter((p) => p.isActive).length,
      };

      const now = new Date();
      const subscriptionsStats = {
        total: subscriptions.length,
        active: subscriptions.filter((s) => s.isActive).length,
        expired: subscriptions.filter((s) => {
          const endDate = s.endDate.toDate();
          return endDate < now;
        }).length,
      };

      return {
        subscriptionPlans: plansStats,
        userSubscriptions: subscriptionsStats,
      };
    } catch (error) {
      console.error('Error loading subscription details:', error);
      return {
        subscriptionPlans: { total: 0, active: 0 },
        userSubscriptions: { total: 0, active: 0, expired: 0 },
      };
    }
  };

  // Function to load countries and app info details on demand
  const loadCountriesAppInfoDetails = async () => {
    try {
      const [countries, settings] = await Promise.all([
        getAllCountries(),
        getAppSettings(),
      ]);

      const countriesStats = {
        total: countries.length,
        withCategories: countries.filter((c) => c.categories && c.categories.length > 0).length,
      };

      const settingsStats = {
        minimumVersion: settings?.minimumVersion || 'N/A',
        liveVersion: settings?.liveVersion || 'N/A',
        languagesCount: settings?.languagesSupported?.length || 0,
      };

      return {
        countries: countriesStats,
        appSettings: settingsStats,
      };
    } catch (error) {
      console.error('Error loading countries and app info:', error);
      return {
        countries: { total: 0, withCategories: 0 },
        appSettings: { minimumVersion: 'N/A', liveVersion: 'N/A', languagesCount: 0 },
      };
    }
  };

  // Function to load category search chart data on demand
  const loadCategorySearchData = async () => {
    try {
      const categories = await getAllCategories();
      const categoryData = processCategorySearchData(categories);
      return categoryData;
    } catch (error) {
      console.error('Error loading category search data:', error);
      return [];
    }
  };

  // Function to load prompts analytics chart data on demand
  const loadPromptsAnalyticsData = async () => {
    try {
      const prompts = await getAllPrompts();
      const promptsData = processPromptsAnalyticsData(prompts);
      return promptsData;
    } catch (error) {
      console.error('Error loading prompts analytics data:', error);
      return {
        topPrompts: [],
        overview: { total: 0, trending: 0, regular: 0 }
      };
    }
  };

  // Function to load generation stats chart data on demand
  const loadGenerationData = async () => {
    try {
      const generations = filterTestUsers(await getAllUserGenerations(), (g) => g.userId);
      const genData = processGenerationData(generations);
      return genData;
    } catch (error) {
      console.error('Error loading generation data:', error);
      return {
        dayWise: [],
        monthWise: [],
        yearWise: []
      };
    }
  };

  // Function to load user login activity chart data on demand
  const loadUserLoginData = async () => {
    try {
      const users = filterTestUsers(await getAllUsers(), (u) => u.id);
      const loginData = await processUserLoginData(users);
      return loginData;
    } catch (error) {
      console.error('Error loading user login data:', error);
      return {
        dayWise: [],
        monthWise: [],
        yearWise: []
      };
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'Dashboard' }]} />

        {/* Welcome Section */}
        <DashboardHeader />

        {/* Error Message */}
        {error && <DashboardErrorMessage error={error} />}

        {/* Quick Actions */}
        <QuickActionsCard />

        {/* Analytics Charts */}
        <DashboardCharts
          onLoadUserLoginData={loadUserLoginData}
          onLoadCategorySearchData={loadCategorySearchData}
          onLoadPromptsAnalyticsData={loadPromptsAnalyticsData}
          onLoadGenerationData={loadGenerationData}
        />

        {/* Combined Statistics and Recent Items */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <RecentUsersCard stats={stats.users} onLoadUsers={loadRecentUsers} />
          <RecentCategoriesCard stats={stats.categories} onLoadCategories={loadRecentCategories} />
          <RecentPromptsCard stats={stats.prompts} onLoadPrompts={loadRecentPrompts} />
          <RecentFeedbackCard stats={stats.feedback} onLoadFeedback={loadRecentFeedback} />
          <SubscriptionsStatsCard
            subscriptionPlans={stats.subscriptionPlans}
            userSubscriptions={stats.userSubscriptions}
            onLoadSubscriptions={loadSubscriptionDetails}
          />
          <CountriesAppInfoCard 
            countries={stats.countries} 
            appSettings={stats.appSettings} 
            onLoadCountriesAppInfo={loadCountriesAppInfoDetails}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
