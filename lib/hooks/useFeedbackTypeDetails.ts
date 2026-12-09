'use client';

import { useState, useEffect, useCallback } from 'react';
import { getFeedbackTypeById } from '@/lib/services/feedback-type.service';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { getUsersByIds } from '@/lib/services/user.service';

export function useFeedbackTypeDetails(typeId: string) {
    const [type, setType] = useState<FeedbackType | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [creatorUser, setCreatorUser] = useState<User | null>(null);
    const [updaterUser, setUpdaterUser] = useState<User | null>(null);

    const fetchType = useCallback(async () => {
        if (!typeId) return;
        try {
            setIsLoading(true);
            setError(null);
            const data = await getFeedbackTypeById(typeId);
            if (!data) {
                setError('Feedback type not found');
                return;
            }
            setType(data);

            // Fetch user details for audit info
            const userIds = [];
            if (data.createdBy) userIds.push(data.createdBy);
            if (data.updatedBy) userIds.push(data.updatedBy);

            if (userIds.length > 0) {
                const usersArray = await getUsersByIds(userIds);
                const usersRecord: Record<string, User> = usersArray.reduce((acc, user) => {
                    acc[user.id] = user;
                    return acc;
                }, {} as Record<string, User>);

                if (data.createdBy) setCreatorUser(usersRecord[data.createdBy] || null);
                if (data.updatedBy) setUpdaterUser(usersRecord[data.updatedBy] || null);
            }
        } catch {
            setError('Failed to load feedback type');
        } finally {
            setIsLoading(false);
        }
    }, [typeId]);

    useEffect(() => {
        fetchType();
    }, [fetchType]);

    return { type, isLoading, error, creatorUser, updaterUser, refetch: fetchType };
}
