import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppSelector } from '@/lib/store/hooks';
import {
    getDeletedFeedbackGroups,
    restoreFeedbackGroup,
    permanentlyDeleteFeedbackGroup,
} from '@/lib/services/feedback-group.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { Timestamp } from 'firebase/firestore';

export type SortField = 'name' | 'priority' | 'deletedAt';
export type SortOrder = 'asc' | 'desc';

export function useFeedbackGroupsTrash() {
    const { user } = useAppSelector((state) => state.auth);

    // Data states
    const [groups, setGroups] = useState<FeedbackGroup[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [userCache, setUserCache] = useState<Record<string, User>>({});

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [sortField, setSortField] = useState<SortField>('deletedAt');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');


    // Permanent Delete modal
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<FeedbackGroup | null>(null);

    // Restore modal
    const [restoreModalOpen, setRestoreModalOpen] = useState(false);
    const [groupToRestore, setGroupToRestore] = useState<FeedbackGroup | null>(null);

    const [isProcessing, setIsProcessing] = useState(false);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchTrash = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getDeletedFeedbackGroups();
            setGroups(data);
        } catch (err) {
            setError('Failed to load deleted groups');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchAuditorUsers = useCallback(async () => {
        try {
            const uniqueUserIds = [
                ...new Set([
                    ...groups.map(g => g.deletedBy).filter(Boolean) as string[],
                    ...groups.map(g => g.createdBy).filter(Boolean) as string[]
                ])
            ];

            if (uniqueUserIds.length === 0) return;

            const users = await getUsersByIds(uniqueUserIds);
            const userMap = users.reduce((acc, user) => {
                acc[user.id] = user;
                return acc;
            }, {} as Record<string, User>);

            setUserCache(prev => ({ ...prev, ...userMap }));
        } catch (err) {
            console.error('Error fetching auditor users:', err);
        }
    }, [groups]);

    useEffect(() => {
        fetchTrash();
    }, [fetchTrash]);

    useEffect(() => {
        if (groups.length > 0) {
            fetchAuditorUsers();
        }
    }, [groups, fetchAuditorUsers]);

    // Client-side filtering and sorting
    const filteredAndSortedGroups = useMemo(() => {
        let result = [...groups];



        // Apply search filter
        if (debouncedSearchQuery.trim()) {
            const q = debouncedSearchQuery.toLowerCase();
            result = result.filter(g =>
                g.name.toLowerCase().includes(q) ||
                (g.description && g.description.toLowerCase().includes(q))
            );
        }

        // Apply sorting
        result.sort((a, b) => {
            let aValue: any, bValue: any;

            switch (sortField) {
                case 'name':
                    aValue = (a[sortField] || '').toLowerCase();
                    bValue = (b[sortField] || '').toLowerCase();
                    break;
                case 'priority':
                    aValue = a.priority;
                    bValue = b.priority;
                    break;
                case 'deletedAt':
                    aValue = a.deletedAt?.toMillis() || 0;
                    bValue = b.deletedAt?.toMillis() || 0;
                    break;
                default:
                    return 0;
            }

            if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [groups, debouncedSearchQuery, sortField, sortOrder]);

    const openRestoreModal = (group: FeedbackGroup) => {
        setGroupToRestore(group);
        setRestoreModalOpen(true);
    };

    const closeRestoreModal = () => {
        setGroupToRestore(null);
        setRestoreModalOpen(false);
    };

    const handleRestore = async () => {
        if (!user || !groupToRestore) return;
        try {
            setIsProcessing(true);
            await restoreFeedbackGroup(groupToRestore.id, user.id);
            setGroups((prev) => prev.filter((g) => g.id !== groupToRestore.id));
            closeRestoreModal();
        } catch {
            setError('Failed to restore group');
        } finally {
            setIsProcessing(false);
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

    const handlePermanentDelete = async () => {
        if (!groupToDelete) return;
        try {
            setIsProcessing(true);
            await permanentlyDeleteFeedbackGroup(groupToDelete.id);
            setGroups((prev) => prev.filter((g) => g.id !== groupToDelete.id));
            closeDeleteModal();
        } catch {
            setError('Failed to permanently delete group');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const clearFilters = () => {
        setSearchQuery('');
        setDebouncedSearchQuery('');
        setSortField('deletedAt');
        setSortOrder('desc');
    };

    const formatTimestamp = (timestamp: Timestamp | null): string => {
        if (!timestamp) return '-';
        const date = timestamp.toDate();
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date).replace(/,/g, '');
    };

    const hasActiveFilters =
        debouncedSearchQuery.trim() !== '';

    return {
        groups: filteredAndSortedGroups,
        isLoading,
        error,
        userCache,
        searchQuery, setSearchQuery,
        debouncedSearchQuery,
        sortField, sortOrder,
        handleSort, clearFilters,
        hasActiveFilters,
        deleteModalOpen, groupToDelete,
        openDeleteModal, closeDeleteModal,
        restoreModalOpen, groupToRestore,
        openRestoreModal, closeRestoreModal,
        handleRestore,
        handlePermanentDelete,
        isProcessing,
        refetch: fetchTrash,
        totalCount: groups.length,
        filteredCount: filteredAndSortedGroups.length,
        formatTimestamp,
    };
}
