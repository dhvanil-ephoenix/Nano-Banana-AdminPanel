'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import {
    getAssignedTypesForGroup,
    addTypeToGroup,
    removeTypeFromGroup,
    toggleTypeActiveInGroup,
} from '@/lib/services/feedback-assignment.service';
import { getAllFeedbackTypes } from '@/lib/services/feedback-type.service';
import {
    AssignedFeedbackType,
    FeedbackType,
} from '@/lib/types/feedback-dynamic.types';

export function useFeedbackAssignments(groupId: string) {
    const { user } = useAppSelector((state) => state.auth);

    const [assignedTypes, setAssignedTypes] = useState<AssignedFeedbackType[]>([]);
    const [availableTypes, setAvailableTypes] = useState<FeedbackType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const fetchData = useCallback(async () => {
        if (!groupId) return;
        try {
            setIsLoading(true);
            setError(null);
            // 1 group doc read + N type doc reads + 1 query for all types
            const [assigned, all] = await Promise.all([
                getAssignedTypesForGroup(groupId),
                getAllFeedbackTypes(),
            ]);
            setAssignedTypes(assigned);
            // Available = all active types NOT yet assigned to this group
            const assignedIds = new Set(assigned.map((t) => t.id));
            setAvailableTypes(all.filter((t) => !assignedIds.has(t.id)));
        } catch (err) {
            setError('Failed to load assignments');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [groupId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    /**
     * Assign a new type to this group.
     * Appends a new GroupTypeEntry to the group's assignedTypes array.
     */
    const handleAddType = async (typeId: string) => {
        if (!user) return;
        try {
            setIsProcessing(true);
            await addTypeToGroup(groupId, typeId);
            await fetchData(); // Refresh to get enriched type data
        } catch (err: any) {
            setError(err.message || 'Failed to assign type');
        } finally {
            setIsProcessing(false);
        }
    };

    /**
     * Remove a type from this group.
     * Filters the typeId out of the group's assignedTypes array.
     * Parameter is typeId (the FeedbackType.id), not an assignmentId.
     */
    const handleRemoveType = async (typeId: string) => {
        try {
            setIsProcessing(true);
            await removeTypeFromGroup(groupId, typeId);
            setAssignedTypes((prev) => prev.filter((t) => t.id !== typeId));
            await fetchData(); // Refresh available list
        } catch {
            setError('Failed to remove type');
        } finally {
            setIsProcessing(false);
        }
    };



    /**
     * Toggle a type's isActive flag within this group.
     * Parameter is typeId (the FeedbackType.id), not an assignmentId.
     */
    const handleToggleAssignmentActive = async (typeId: string, isActive: boolean) => {
        try {
            await toggleTypeActiveInGroup(groupId, typeId, isActive);
            setAssignedTypes((prev) =>
                prev.map((t) =>
                    t.id === typeId ? { ...t, assignmentIsActive: isActive } : t
                )
            );
        } catch {
            setError('Failed to toggle assignment');
        }
    };

    return {
        assignedTypes,
        availableTypes,
        isLoading,
        error,
        isProcessing,
        handleAddType,
        handleRemoveType,
        handleToggleAssignmentActive,
        refetch: fetchData,
    };
}
