import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TryPromptGeneration } from '@/lib/types/try-prompt-generation.types';
import {
  getPaginatedTryPromptGenerations,
  getTryPromptGenerationStats,
  deleteTryPromptGeneration,
} from '@/lib/services/try-prompt-generation.service';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';

export type SortField = 'createdAt' | 'promptTitle' | 'status' | 'provider';
export type SortOrder = 'asc' | 'desc';
export type StatusFilter = 'all' | 'success' | 'error';
export type SourceFilter = 'all' | 'prompt' | 'featured-prompt';

export interface TryPromptHistoryStats {
  total: number;
  success: number;
  failed: number;
}

interface UseTryPromptHistoryListReturn {
  // Data
  generations: TryPromptGeneration[];
  filteredAndSortedGenerations: TryPromptGeneration[];
  stats: TryPromptHistoryStats;

  // Loading states
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;

  // Filter states
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  statusFilter: StatusFilter;
  sourceFilter: SourceFilter;
  hasActiveFilters: boolean;

  // Actions
  setSearchQuery: (query: string) => void;
  setStatusFilter: (filter: StatusFilter) => void;
  setSourceFilter: (filter: SourceFilter) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;
  loadMore: () => Promise<void>;

  // CRUD operations
  handleView: (generation: TryPromptGeneration) => void;
  handleDeleteClick: (generation: TryPromptGeneration) => void;
  handleDeleteConfirm: () => Promise<void>;

  // Delete modal
  deleteModal: {
    isOpen: boolean;
    generation: TryPromptGeneration | null;
  };
  setDeleteModal: (modal: { isOpen: boolean; generation: TryPromptGeneration | null }) => void;

  // Utilities
  formatTimestamp: (timestamp: any) => string | null;
  getStatusColor: (status: string) => string;
  getStatusBadge: (status: string) => string;
}

const ITEMS_PER_PAGE = 10;

export function useTryPromptHistoryList(): UseTryPromptHistoryListReturn {
  const router = useRouter();

  const [generations, setGenerations] = useState<TryPromptGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [stats, setStats] = useState<TryPromptHistoryStats>({ total: 0, success: 0, failed: 0 });

  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    generation: TryPromptGeneration | null;
  }>({
    isOpen: false,
    generation: null,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const globalStats = await getTryPromptGenerationStats();
        setStats(globalStats);
      } catch (err) {
        console.error('Error fetching try prompt history stats:', err);
      }
    }
    fetchStats();
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const filters = {
        status: statusFilter,
        sourceType: sourceFilter,
        sortField,
        sortOrder,
      };

      const result = await getPaginatedTryPromptGenerations(ITEMS_PER_PAGE, undefined, filters);

      setGenerations(result.generations);
      setLastDoc(result.lastDoc);
      setHasMore(result.generations.length === ITEMS_PER_PAGE);
    } catch (err: any) {
      console.error('Error fetching try prompt history:', err);
      if (err.message?.includes('requires an index')) {
        setError('This filter combination requires a database index. Please reset filters.');
      } else {
        setError('Failed to load try prompt history');
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sourceFilter, sortField, sortOrder]);

  const loadMore = async () => {
    if (!hasMore || loadingMore || !lastDoc) return;

    try {
      setLoadingMore(true);

      const filters = {
        status: statusFilter,
        sourceType: sourceFilter,
        sortField,
        sortOrder,
      };

      const result = await getPaginatedTryPromptGenerations(ITEMS_PER_PAGE, lastDoc, filters);

      setGenerations((prev) => [...prev, ...result.generations]);
      setLastDoc(result.lastDoc);
      setHasMore(result.generations.length === ITEMS_PER_PAGE);
    } catch (err) {
      console.error('Error loading more try prompt history:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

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

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-50';
      case 'error':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusBadge = (status: string): string => {
    switch (status) {
      case 'success':
        return 'Success';
      case 'error':
        return 'Failed';
      default:
        return status;
    }
  };

  const handleView = (generation: TryPromptGeneration) => {
    router.push(`/try-prompt-history/view/${generation.id}`);
  };

  const handleDeleteClick = (generation: TryPromptGeneration) => {
    setDeleteModal({ isOpen: true, generation });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.generation) return;

    try {
      await deleteTryPromptGeneration(deleteModal.generation.id);
      setDeleteModal({ isOpen: false, generation: null });
      await loadInitialData();
    } catch (err) {
      console.error('Error deleting try prompt history record:', err);
      setError('Failed to delete history record');
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filteredAndSortedGenerations = useMemo(() => {
    let filtered = [...generations];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((gen) => {
        return (
          (gen.promptText || '').toLowerCase().includes(q) ||
          (gen.promptTitle || '').toLowerCase().includes(q) ||
          (gen.testedByName || '').toLowerCase().includes(q) ||
          (gen.testedByEmail || '').toLowerCase().includes(q) ||
          gen.id.toLowerCase().includes(q)
        );
      });
    }

    return filtered;
  }, [generations, searchQuery]);

  const clearFilters = () => {
    setSearchQuery('');
    setSortField('createdAt');
    setSortOrder('desc');
    setStatusFilter('all');
    setSourceFilter('all');
  };

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      statusFilter !== 'all' ||
      sourceFilter !== 'all' ||
      sortField !== 'createdAt' ||
      sortOrder !== 'desc'
    );
  }, [searchQuery, statusFilter, sourceFilter, sortField, sortOrder]);

  return {
    generations,
    filteredAndSortedGenerations,
    stats,

    loading,
    loadingMore,
    error,
    hasMore,

    searchQuery,
    sortField,
    sortOrder,
    statusFilter,
    sourceFilter,
    hasActiveFilters,

    setSearchQuery,
    setStatusFilter,
    setSourceFilter,
    handleSort,
    clearFilters,
    loadMore,

    handleView,
    handleDeleteClick,
    handleDeleteConfirm,

    deleteModal,
    setDeleteModal,

    formatTimestamp,
    getStatusColor,
    getStatusBadge,
  };
}
