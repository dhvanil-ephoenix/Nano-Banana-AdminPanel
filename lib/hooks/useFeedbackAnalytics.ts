'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    getAggregatedResponseStats,
    getRecentFeedbackResponses,
} from '@/lib/services/feedback-response.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { getFeedbackGroupsByIds } from '@/lib/services/feedback-group.service';
import { FeedbackResponseRecord, FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';

interface AnalyticsData {
    totalResponses: number;
    totalPositive: number;
    totalNegative: number;
    totalDismissed: number;
    conversionRate: number;
    dayWise: { date: string; positive: number; negative: number; dismissed: number }[];
    monthWise: { month: string; positive: number; negative: number; dismissed: number }[];
    yearWise: { year: string; positive: number; negative: number; dismissed: number }[];
}

export function useFeedbackAnalytics() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [recentResponses, setRecentResponses] = useState<FeedbackResponseRecord[]>([]);
    const [userCache, setUserCache] = useState<Record<string, User>>({});
    const [groupCache, setGroupCache] = useState<Record<string, FeedbackGroup>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            // Fetch aggregated stats
            const stats = await getAggregatedResponseStats();
            setData(stats);

            // Fetch recent responses (last 20) via service
            try {
                const recent = await getRecentFeedbackResponses(20);
                setRecentResponses(recent);

                // Build userCache from unique userIds
                const uniqueUserIds = [...new Set(recent.map((r) => r.userId).filter(Boolean))];
                if (uniqueUserIds.length > 0) {
                    const users = await getUsersByIds(uniqueUserIds);
                    const cache = users.reduce((acc, user) => {
                        acc[user.id] = user;
                        return acc;
                    }, {} as Record<string, User>);
                    setUserCache(cache);
                }

                // Build groupCache from unique groupIds via service
                const uniqueGroupIds = [...new Set(recent.map((r) => r.groupId).filter(Boolean))];
                if (uniqueGroupIds.length > 0) {
                    const groups = await getFeedbackGroupsByIds(uniqueGroupIds);
                    const gCache = groups.reduce((acc, group) => {
                        acc[group.id] = group;
                        return acc;
                    }, {} as Record<string, FeedbackGroup>);
                    setGroupCache(gCache);
                }
            } catch (recentErr) {
                console.error('Error fetching recent responses:', recentErr);
                setRecentResponses([]);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load analytics');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return {
        data,
        recentResponses,
        userCache,
        groupCache,
        isLoading,
        error,
        refetch: fetchData,
    };
}
