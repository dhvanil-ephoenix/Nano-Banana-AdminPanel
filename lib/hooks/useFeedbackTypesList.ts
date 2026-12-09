'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import {
    getAllFeedbackTypes,
    softDeleteFeedbackType,
    toggleFeedbackTypeActive,
} from '@/lib/services/feedback-type.service';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';

export type SortField = 'name' | 'createdAt' | 'display.userHeatmap' | 'isActive' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

export function useFeedbackTypesList() {
    const { user } = useAppSelector((state) => state.auth);

    const [types, setTypes] = useState<FeedbackType[]>([]);
    const [filteredTypes, setFilteredTypes] = useState<FeedbackType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [userCache, setUserCache] = useState<Record<string, User>>({});

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');

    // Sorting
    const [sortField, setSortField] = useState<SortField>('createdAt');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

    // Delete modal
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [typeToDelete, setTypeToDelete] = useState<FeedbackType | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchTypes = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getAllFeedbackTypes();
            setTypes(data);
        } catch (err) {
            setError('Failed to load feedback types');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchAuditUsers = useCallback(async () => {
        try {
            const uniqueUserIds = [
                ...new Set([
                    ...types.map(t => t.createdBy).filter(Boolean) as string[],
                    ...types.map(t => t.updatedBy).filter(Boolean) as string[]
                ])
            ];

            if (uniqueUserIds.length === 0) return;

            const { getUsersByIds } = await import('@/lib/services/user.service');
            const users = await getUsersByIds(uniqueUserIds);
            const userMap = users.reduce((acc, user) => {
                acc[user.id] = user;
                return acc;
            }, {} as Record<string, User>);

            setUserCache(prev => ({ ...prev, ...userMap }));
        } catch (err) {
            console.error('Error fetching audit users:', err);
        }
    }, [types]);

    useEffect(() => {
        fetchTypes();
    }, [fetchTypes]);

    useEffect(() => {
        if (types.length > 0) {
            fetchAuditUsers();
        }
    }, [types, fetchAuditUsers]);

    // Client-side filter + sort
    useEffect(() => {
        let result = [...types];

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter((t) => t.name.toLowerCase().includes(q));
        }
        if (filterActive !== 'all') {
            result = result.filter((t) => t.isActive === (filterActive === 'active'));
        }

        result.sort((a, b) => {
            if (sortField === 'name') {
                return sortOrder === 'asc'
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name);
            }
            if (sortField === 'createdAt' || sortField === 'updatedAt') {
                const aVal = a[sortField]?.toMillis?.() ?? (a[sortField] instanceof Date ? a[sortField].getTime() : 0);
                const bVal = b[sortField]?.toMillis?.() ?? (b[sortField] instanceof Date ? b[sortField].getTime() : 0);
                return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
            }
            if (sortField === 'display.userHeatmap') {
                const order = { low: 1, medium: 2, high: 3 };
                const aVal = order[a.display.userHeatmap] ?? 0;
                const bVal = order[b.display.userHeatmap] ?? 0;
                return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
            }
            if (sortField === 'isActive') {
                return sortOrder === 'asc'
                    ? (a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1)
                    : (a.isActive === b.isActive ? 0 : a.isActive ? 1 : -1);
            }
            return 0;
        });

        setFilteredTypes(result);
    }, [types, searchQuery, filterActive, sortField, sortOrder]);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const openDeleteModal = (type: FeedbackType) => {
        setTypeToDelete(type);
        setDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setTypeToDelete(null);
        setDeleteModalOpen(false);
    };

    const handleSoftDelete = async () => {
        if (!typeToDelete || !user) return;
        try {
            setIsDeleting(true);
            await softDeleteFeedbackType(typeToDelete.id, user.id);
            setTypes((prev) => prev.filter((t) => t.id !== typeToDelete.id));
            closeDeleteModal();
        } catch {
            setError('Failed to delete type');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleToggleActive = async (id: string, isActive: boolean) => {
        try {
            await toggleFeedbackTypeActive(id, isActive);
            setTypes((prev) =>
                prev.map((t) => (t.id === id ? { ...t, isActive } : t))
            );
        } catch {
            setError('Failed to toggle active status');
        }
    };

    const formatTimestamp = (timestamp: any): string | null => {
        if (!timestamp) return null;
        try {
            const date = timestamp.toDate?.() || new Date(timestamp);
            return new Intl.DateTimeFormat('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }).format(date).replace(/,/g, '');
        } catch {
            return null;
        }
    };

    return {
        types: filteredTypes,
        isLoading, error,
        userCache,
        searchQuery, setSearchQuery,
        filterActive, setFilterActive,
        sortField, sortOrder, handleSort,
        deleteModalOpen, typeToDelete,
        openDeleteModal, closeDeleteModal,
        handleSoftDelete, isDeleting,
        handleToggleActive,
        formatTimestamp,
        refetch: fetchTypes,
        totalCount: types.length,
        filteredCount: filteredTypes.length,
    };
}
