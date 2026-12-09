'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import { getFeedbackGroupById } from '@/lib/services/feedback-group.service';
import { getAssignedTypesForGroup } from '@/lib/services/feedback-assignment.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { FeedbackGroup, AssignedFeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { Timestamp } from 'firebase/firestore';

export function useFeedbackGroupDetails(groupId: string) {
    const { user } = useAppSelector((state) => state.auth);

    const [group, setGroup] = useState<FeedbackGroup | null>(null);
    const [assignedTypes, setAssignedTypes] = useState<AssignedFeedbackType[]>([]);
    const [creatorUser, setCreatorUser] = useState<User | null>(null);
    const [updaterUser, setUpdaterUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        if (!groupId) return;
        try {
            setIsLoading(true);
            setError(null);
            // 1 read: getFeedbackGroupById (group doc contains assignedTypes inline)
            // N reads: getAssignedTypesForGroup fetches full type data for each entry
            const [groupData, typesData] = await Promise.all([
                getFeedbackGroupById(groupId),
                getAssignedTypesForGroup(groupId),
            ]);
            if (!groupData) {
                setError('Group not found.');
                return;
            }
            setGroup(groupData);
            setAssignedTypes(typesData);

            // Fetch audit users
            const userIds = [groupData.createdBy];
            if (groupData.updatedBy) userIds.push(groupData.updatedBy);

            const users = await getUsersByIds(userIds);
            const creator = users.find(u => u.id === groupData.createdBy);
            const updater = groupData.updatedBy ? users.find(u => u.id === groupData.updatedBy) : null;

            setCreatorUser(creator || null);
            setUpdaterUser(updater || null);
        } catch (err) {
            setError('Failed to load group details.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [groupId]);

    const formatTimestamp = (timestamp: Timestamp): string => {
        if (!timestamp) return '-';
        const date = timestamp.toDate();
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return {
        group,
        assignedTypes,
        creatorUser,
        updaterUser,
        isLoading,
        error,
        formatTimestamp,
        refetch: fetchData,
    };
}
