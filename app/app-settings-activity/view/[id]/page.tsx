'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { AppSettingsActivity } from '@/lib/types/app-settings-activity.types';
import { BannerPrompt } from '@/lib/types/app-settings.types';
import { getAppSettingsActivity } from '@/lib/services/app-settings-activity.service';
import { getPromptById } from '@/lib/services/prompt.service';
import { getAllCategories } from '@/lib/services/category.service';
import {
  ActivityHeader,
  ActivityInfoCards,
  ChangeItem,
} from '@/components/app-settings-activity';
import { getImageUrl } from '@/lib/utils/image.utils';

interface BannerDisplay {
  promptId: string;
  promptTitle: string;
  promptImageUrl: string;
  categoryName: string;
  order: number;
  imageUrl?: string;
  isDeleted?: boolean;
}

export default function ActivityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const activityId = params.id as string;
  
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState<AppSettingsActivity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bannerChanges, setBannerChanges] = useState<{
    oldBanners: BannerDisplay[];
    newBanners: BannerDisplay[];
  } | null>(null);
  const [loadingBanners, setLoadingBanners] = useState(false);

  useEffect(() => {
    fetchActivity();
  }, [activityId]);

  useEffect(() => {
    if (activity) {
      loadBannerChanges();
    }
  }, [activity]);

  const loadBannerChanges = async () => {
    if (!activity) return;

    const bannerChange = activity.changes.find(c => c.field === 'banners');
    if (!bannerChange) return;

    try {
      setLoadingBanners(true);
      const oldBanners: BannerPrompt[] = isBannerArray(bannerChange.oldValue) ? bannerChange.oldValue : [];
      const newBanners: BannerPrompt[] = isBannerArray(bannerChange.newValue) ? bannerChange.newValue : [];

      const [oldBannerData, newBannerData] = await Promise.all([
        fetchBannerDisplayData(oldBanners),
        fetchBannerDisplayData(newBanners),
      ]);

      setBannerChanges({
        oldBanners: oldBannerData,
        newBanners: newBannerData,
      });
    } catch (error) {
      console.error('Error loading banner changes:', error);
    } finally {
      setLoadingBanners(false);
    }
  };

  const fetchActivity = async () => {
    try {
      setLoading(true);
      setError(null);
      const activities = await getAppSettingsActivity(100);
      const found = activities.find(a => a.id === activityId);
      
      if (found) {
        setActivity(found);
      } else {
        setError('Activity not found');
      }
    } catch (err) {
      console.error('Error fetching activity:', err);
      setError('Failed to load activity details');
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '-';
    
    try {
      let date: Date;
      
      if (timestamp && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate();
      } else if (timestamp && timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } else {
        date = new Date(timestamp);
      }
      
      if (isNaN(date.getTime())) {
        return '-';
      }
      
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(date);
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return '-';
    }
  };

  const handleBack = () => {
    router.push('/app-settings-activity');
  };

  const isBannerChange = (field: string) => {
    return field === 'banners';
  };

  const isFallbackSequenceChange = (field: string) => {
    return field === 'fallbackModelSequence';
  };

  const isModelChange = (field: string) => {
    return field === 'defaultModel';
  };

  const isBannerArray = (value: any): value is BannerPrompt[] => {
    return Array.isArray(value) && value.length > 0 && 'promptId' in value[0];
  };

  const fetchBannerDisplayData = async (banners: BannerPrompt[]): Promise<BannerDisplay[]> => {
    if (!banners || banners.length === 0) return [];

    try {
      const categories = await getAllCategories(false);

      const displayDataPromises = banners.map(async (banner) => {
        try {
          const prompt = await getPromptById(banner.promptId);
          
          if (prompt && !prompt.isDeleted) {
            const category = categories.find((cat) => cat.id === prompt.categoryId);
            return {
              promptId: banner.promptId,
              promptTitle: prompt.title,
              promptImageUrl: getImageUrl(banner.image) || getImageUrl(prompt.image),
              categoryName: category?.name || 'Unknown',
              order: banner.order,
              imageUrl: getImageUrl(banner.image),
              isDeleted: false,
            };
          } else {
            return {
              promptId: banner.promptId,
              promptTitle: 'Deleted Prompt',
              promptImageUrl: getImageUrl(banner.image),
              categoryName: 'N/A',
              order: banner.order,
              imageUrl: getImageUrl(banner.image),
              isDeleted: true,
            };
          }
        } catch (error) {
          console.error(`Error fetching prompt ${banner.promptId}:`, error);
          return {
            promptId: banner.promptId,
            promptTitle: 'Error Loading',
            promptImageUrl: getImageUrl(banner.image),
            categoryName: 'N/A',
            order: banner.order,
            imageUrl: getImageUrl(banner.image),
            isDeleted: false,
          };
        }
      });

      return await Promise.all(displayDataPromises);
    } catch (error) {
      console.error('Error fetching banner display data:', error);
      return [];
    }
  };

  const renderBannerComparison = () => {
    if (!bannerChanges) {
      return (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-sm text-secondary mt-2">Loading banner data...</p>
        </div>
      );
    }

    const { oldBanners: oldBannerData, newBanners: newBannerData } = bannerChanges;

    // Find added, removed, and reordered banners
    const oldIds = oldBannerData.map(b => b.promptId);
    const newIds = newBannerData.map(b => b.promptId);
    
    const added = newBannerData.filter(b => !oldIds.includes(b.promptId));
    const removed = oldBannerData.filter(b => !newIds.includes(b.promptId));
    const kept = newBannerData.filter(b => oldIds.includes(b.promptId));

    return (
      <div className="space-y-6">
        {/* Summary */}
        <div className="bg-gradient-to-r from-accent/10 to-accent/5 rounded-lg p-4 border border-accent/20">
          <div className="flex items-center gap-3">
            <Icons.info size={20} className="text-accent" />
            <div>
              <p className="text-sm font-semibold text-primary font-body">
                Banner Changes Summary
              </p>
              <p className="text-xs text-secondary font-body mt-1">
                {oldBannerData.length} banner{oldBannerData.length !== 1 ? 's' : ''} → {newBannerData.length} banner{newBannerData.length !== 1 ? 's' : ''}
                {added.length > 0 && ` • ${added.length} added`}
                {removed.length > 0 && ` • ${removed.length} removed`}
                {kept.length > 0 && oldBannerData.length > 0 && newBannerData.length > 0 && ` • ${kept.length} kept`}
              </p>
            </div>
          </div>
        </div>

        {/* Added Banners */}
        {added.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Icons.plus size={16} className="text-green-600" />
              </div>
              <h5 className="text-base font-semibold text-primary font-body">
                Added Banners ({added.length})
              </h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {added.map((banner, index) => (
                <div key={`added-${banner.promptId}-${index}`} className="bg-green-50 rounded-lg p-3 border border-green-200">
                  <div className="relative w-full h-32 rounded-lg overflow-hidden bg-white mb-2">
                    {banner.promptImageUrl ? (
                      <img
                        src={banner.promptImageUrl}
                        alt={banner.promptTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Icons.images size={24} className="text-gray-400" />
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-primary font-body truncate">
                    {banner.promptTitle}
                  </p>
                  <p className="text-xs text-secondary font-body">
                    {banner.categoryName}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-xs px-2 py-0.5 bg-green-200 text-green-700 rounded-full font-medium">
                      Position {banner.order + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Removed Banners */}
        {removed.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <Icons.trash size={16} className="text-red-600" />
              </div>
              <h5 className="text-base font-semibold text-primary font-body">
                Removed Banners ({removed.length})
              </h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {removed.map((banner, index) => (
                <div key={`removed-${banner.promptId}-${index}`} className="bg-red-50 rounded-lg p-3 border border-red-200 opacity-75">
                  <div className="relative w-full h-32 rounded-lg overflow-hidden bg-white mb-2">
                    {banner.promptImageUrl ? (
                      <img
                        src={banner.promptImageUrl}
                        alt={banner.promptTitle}
                        className="w-full h-full object-cover grayscale"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Icons.images size={24} className="text-gray-400" />
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-primary font-body truncate line-through">
                    {banner.promptTitle}
                  </p>
                  <p className="text-xs text-secondary font-body">
                    {banner.categoryName}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-xs px-2 py-0.5 bg-red-200 text-red-700 rounded-full font-medium">
                      Was at position {banner.order + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Kept/Reordered Banners */}
        {kept.length > 0 && oldBannerData.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Icons.refresh size={16} className="text-blue-600" />
              </div>
              <h5 className="text-base font-semibold text-primary font-body">
                Kept Banners ({kept.length})
              </h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kept.map((banner, index) => {
                const oldBanner = oldBannerData.find(b => b.promptId === banner.promptId);
                const orderChanged = oldBanner && oldBanner.order !== banner.order;
                
                return (
                  <div key={`kept-${banner.promptId}-${index}`} className={`rounded-lg p-3 border ${orderChanged ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="relative w-full h-32 rounded-lg overflow-hidden bg-white mb-2">
                      {banner.promptImageUrl ? (
                        <img
                          src={banner.promptImageUrl}
                          alt={banner.promptTitle}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Icons.images size={24} className="text-gray-400" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-primary font-body truncate">
                      {banner.promptTitle}
                    </p>
                    <p className="text-xs text-secondary font-body">
                      {banner.categoryName}
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      {orderChanged ? (
                        <span className="text-xs px-2 py-0.5 bg-blue-200 text-blue-700 rounded-full font-medium">
                          {oldBanner!.order + 1} → {banner.order + 1}
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full font-medium">
                          Position {banner.order + 1}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {oldBannerData.length === 0 && newBannerData.length === 0 && (
          <div className="text-center py-8 text-secondary">
            <Icons.images size={48} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm font-body">No banner data available</p>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !activity) {
    return (
      <AdminLayout>
        <div className="w-full">
          <Breadcrumbs 
            items={[
              { label: 'App Settings', href: '/app-settings' },
              { label: 'Activity Log', href: '/app-settings-activity' },
              { label: 'View Activity' }
            ]} 
          />
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
            <div className="flex items-center gap-2">
              <Icons.alert size={20} className="text-secondary" />
              <p className="text-secondary font-body">{error || 'Activity not found'}</p>
            </div>
          </div>
          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
          >
            <Icons.arrowLeft size={20} />
            <span>Back to Activity Log</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="w-full">
        <Breadcrumbs 
          items={[
            { label: 'App Settings', href: '/app-settings' },
            { label: 'Activity Log', href: '/app-settings-activity' },
            { label: 'View Activity' }
          ]} 
        />

        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
            >
              <Icons.arrowLeft size={20} />
              <span className="font-body text-sm">Back to Activity Log</span>
            </button>
            <h1 className="text-4xl font-bold text-primary font-heading">
              Activity Details
            </h1>
            <p className="text-secondary mt-2 font-body">
              View detailed information about this activity
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          <ActivityHeader
            adminName={activity.adminName}
            adminEmail={activity.adminEmail}
            changesCount={activity.changes.length}
            timestamp={activity.timestamp}
            formatTimestamp={formatTimestamp}
          />

          <div className="p-8">
            <h3 className="text-xl font-bold text-primary font-heading mb-6">
              Activity Information
            </h3>
            
            <ActivityInfoCards
              adminId={activity.adminId}
              activityId={activity.id}
              timestamp={activity.timestamp}
              changesCount={activity.changes.length}
              formatTimestamp={formatTimestamp}
            />

            <div className="mt-8">
              <h3 className="text-xl font-bold text-primary font-heading mb-6">
                Changes Made
              </h3>
              <div className="space-y-4">
                {activity.changes.map((change, index) => (
                  <ChangeItem
                    key={index}
                    change={change}
                    isBannerChange={isBannerChange}
                    isFallbackSequenceChange={isFallbackSequenceChange}
                    isModelChange={isModelChange}
                    renderBannerComparison={renderBannerComparison}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
