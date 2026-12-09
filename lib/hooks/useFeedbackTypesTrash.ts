'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import {
    getDeletedFeedbackTypes,
    restoreFeedbackType,
    permanentlyDeleteFeedbackType,
    toggleFeedbackTypeActive,
} from '@/lib/services/feedback-type.service';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';

export type SortField = 'name' | 'deletedAt' | 'display.userHeatmap' | 'isActive' | 'createdAt' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

export function useFeedbackTypesTrash() {
    const { user } = useAppSelector((state) => state.auth);

    const [types, setTypes] = useState<FeedbackType[]>([]);
    const [filteredTypes, setFilteredTypes] = useState<FeedbackType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [userCache, setUserCache] = useState<Record<string, User>>({});

    // Filters
    const [searchQuery, setSearchQuery] = useState('');

    // Sorting
    const [sortField, setSortField] = useState<SortField>('deletedAt');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

    // Modals
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [typeToDelete, setTypeToDelete] = useState<FeedbackType | null>(null);
    const [restoreModalOpen, setRestoreModalOpen] = useState(false);
    const [typeToRestore, setTypeToRestore] = useState<FeedbackType | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const fetchTrash = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getDeletedFeedbackTypes();
            setTypes(data);
        } catch (err) {
            setError('Failed to load deleted types');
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
                    ...types.map(t => t.updatedBy).filter(Boolean) as string[],
                    ...types.map(t => t.deletedBy).filter(Boolean) as string[]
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
        fetchTrash();
    }, [fetchTrash]);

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


        result.sort((a, b) => {
            if (sortField === 'name') {
                return sortOrder === 'asc'
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name);
            }
            if (sortField === 'deletedAt' || sortField === 'createdAt' || sortField === 'updatedAt') {
                const aVal = a[sortField]?.toMillis?.() ?? (a[sortField] instanceof Date ? (a[sortField] as Date).getTime() : 0);
                const bVal = b[sortField]?.toMillis?.() ?? (b[sortField] instanceof Date ? (b[sortField] as Date).getTime() : 0);
                return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
            }

            if (sortField === 'display.userHeatmap') {
                return sortOrder === 'asc'
                    ? a.display.userHeatmap.localeCompare(b.display.userHeatmap)
                    : b.display.userHeatmap.localeCompare(a.display.userHeatmap);
            }
            if (sortField === 'isActive') {
                return sortOrder === 'asc'
                    ? (a.isActive === b.isActive ? 0 : a.isActive ? -1 : 1)
                    : (a.isActive === b.isActive ? 0 : a.isActive ? 1 : -1);
            }
            return 0;
        });

        setFilteredTypes(result);
    }, [types, searchQuery, sortField, sortOrder]);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const handleToggleActive = async (id: string, isActive: boolean) => {
        try {
            await toggleFeedbackTypeActive(id, isActive);
            setTypes(prev => prev.map(t => t.id === id ? { ...t, isActive } : t));
        } catch (err) {
            console.error('Error toggling status:', err);
            setError('Failed to update status');
        }
    };

    const handleRestoreClick = (type: FeedbackType) => {
        setTypeToRestore(type);
        setRestoreModalOpen(true);
    };

    const handleRestoreConfirm = async () => {
        if (!typeToRestore || !user) return;
        try {
            setIsProcessing(true);
            await restoreFeedbackType(typeToRestore.id, user.id);
            setTypes((prev) => prev.filter((t) => t.id !== typeToRestore.id));
            setRestoreModalOpen(false);
            setTypeToRestore(null);
        } catch {
            setError('Failed to restore type');
        } finally {
            setIsProcessing(false);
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

    const handlePermanentDelete = async () => {
        if (!typeToDelete) return;
        try {
            setIsProcessing(true);
            await permanentlyDeleteFeedbackType(typeToDelete.id);
            setTypes((prev) => prev.filter((t) => t.id !== typeToDelete.id));
            closeDeleteModal();
        } catch {
            setError('Failed to permanently delete type');
        } finally {
            setIsProcessing(false);
        }
    };

    const clearFilters = () => {
        setSearchQuery('');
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
        totalCount: types.length,
        filteredCount: filteredTypes.length,
        isLoading, error, isProcessing,
        userCache,
        searchQuery, setSearchQuery,
        sortField, sortOrder, handleSort,
        clearFilters,
        hasActiveFilters: searchQuery !== '',

        // Modals
        restoreModal: { isOpen: restoreModalOpen, type: typeToRestore },
        setRestoreModal: (val: { isOpen: boolean, type: FeedbackType | null }) => {
            setRestoreModalOpen(val.isOpen);
            setTypeToRestore(val.type);
        },
        deleteModal: { isOpen: deleteModalOpen, type: typeToDelete },
        closeDeleteModal,
        openDeleteModal,

        // Handlers
        handleRestoreClick,
        handleRestoreConfirm,
        handlePermanentDelete,
        handleToggleActive,
        formatTimestamp,
        refetch: fetchTrash,
    };
}
