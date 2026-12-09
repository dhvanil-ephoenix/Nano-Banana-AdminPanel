'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import {
    getAllFeedbackGroups,
    softDeleteFeedbackGroup,
    toggleFeedbackGroupActive,
} from '@/lib/services/feedback-group.service';
import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { getUsersByIds } from '@/lib/services/user.service';

export type SortField = 'name' | 'priority' | 'createdAt' | 'updatedAt' | 'isActive';
export type SortOrder = 'asc' | 'desc';

export function useFeedbackGroupsList() {
    const { user } = useAppSelector((state) => state.auth);

    const [groups, setGroups] = useState<FeedbackGroup[]>([]);
    const [filteredGroups, setFilteredGroups] = useState<FeedbackGroup[]>([]);
    const [userCache, setUserCache] = useState<Record<string, User>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [filterActive, setFilterActive] = useState<string>('all');

    // Sorting
    const [sortField, setSortField] = useState<SortField>('priority');
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

    // Delete modal
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<FeedbackGroup | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchGroups = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getAllFeedbackGroups();
            setGroups(data);
        } catch (err) {
            setError('Failed to load feedback groups');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    // Fetch unique users for audit columns
    const fetchAllUsers = useCallback(async () => {
        if (groups.length === 0) return;
        try {
            const uniqueUserIds = [
                ...new Set([
                    ...groups.map(g => g.createdBy).filter(Boolean),
                    ...groups.map(g => g.updatedBy).filter(Boolean)
                ])
            ] as string[];

            if (uniqueUserIds.length === 0) return;

            const users = await getUsersByIds(uniqueUserIds);
            const userMap = users.reduce((acc, user) => {
                acc[user.id] = user;
                return acc;
            }, {} as Record<string, User>);

            setUserCache(userMap);
        } catch (err) {
            console.error('Error fetching users for groups:', err);
        }
    }, [groups]);

    useEffect(() => {
        fetchAllUsers();
    }, [fetchAllUsers]);

    // Client-side filter + sort
    useEffect(() => {
        let result = [...groups];

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                (g) => g.name.toLowerCase().includes(q) || g.description?.toLowerCase().includes(q)
            );
        }

        if (filterActive !== 'all') {
            result = result.filter((g) => g.isActive === (filterActive === 'active'));
        }

        result.sort((a, b) => {
            let valA: any = a[sortField as keyof FeedbackGroup];
            let valB: any = b[sortField as keyof FeedbackGroup];

            if (sortField === 'createdAt' || sortField === 'updatedAt') {
                valA = valA?.toMillis?.() || (valA instanceof Date ? valA.getTime() : 0);
                valB = valB?.toMillis?.() || (valB instanceof Date ? valB.getTime() : 0);
            }
            if (sortField === 'isActive') {
                return sortOrder === 'asc'
                    ? (a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1)
                    : (a.isActive === b.isActive ? 0 : a.isActive ? 1 : -1);
            }
            if (typeof valA === 'string') {
                return sortOrder === 'asc'
                    ? valA.localeCompare(valB)
                    : valB.localeCompare(valA);
            }
            return sortOrder === 'asc' ? valA - valB : valB - valA;
        });

        setFilteredGroups(result);
    }, [groups, searchQuery, filterActive, sortField, sortOrder]);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const formatTimestamp = (timestamp: any): string | null => {
        if (!timestamp) return null;
        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            return new Intl.DateTimeFormat('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }).format(date).replace(/,/g, '');
        } catch (error) {
            return null;
        }
    };

    const openDeleteModal = (group: FeedbackGroup) => {
        setGroupToDelete(group);
        setDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setGroupToDelete(null);
        setDeleteModalOpen(false);
    };

    const handleSoftDelete = async () => {
        if (!groupToDelete || !user) return;
        try {
            setIsDeleting(true);
            await softDeleteFeedbackGroup(groupToDelete.id, user.id);
            setGroups((prev) => prev.filter((g) => g.id !== groupToDelete.id));
            closeDeleteModal();
        } catch {
            setError('Failed to delete group');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleToggleActive = async (id: string, isActive: boolean) => {
        try {
            await toggleFeedbackGroupActive(id, isActive);
            setGroups((prev) =>
                prev.map((g) => (g.id === id ? { ...g, isActive } : g))
            );
        } catch {
            setError('Failed to toggle active status');
        }
    };

    return {
        groups: filteredGroups,
        userCache,
        isLoading,
        error,
        searchQuery, setSearchQuery,
        filterActive, setFilterActive,
        sortField, sortOrder, handleSort,
        deleteModalOpen, groupToDelete,
        openDeleteModal, closeDeleteModal,
        handleSoftDelete, isDeleting,
        handleToggleActive,
        formatTimestamp,
        refetch: fetchGroups,
        totalCount: groups.length,
        filteredCount: filteredGroups.length,
    };
}
