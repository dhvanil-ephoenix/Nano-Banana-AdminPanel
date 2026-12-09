import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UserGeneration } from '@/lib/types/user-generation.types';
import { User } from '@/lib/types/user.types';
import { SubscriptionPlan } from '@/lib/types/subscription-plan.types';
import {
  getPaginatedUserGenerations,
  getGlobalGenerationStats,
  deleteUserGeneration,
  UserGenerationsFilter,
} from '@/lib/services/user-generation.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { getAllSubscriptionPlans } from '@/lib/services/subscription-plan.service';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { useTestModeFilter } from '@/lib/hooks/useTestModeFilter';

export type SortField = 'createdAt' | 'userId' | 'promptText' | 'generationStatus';
export type SortOrder = 'asc' | 'desc';
export type StatusFilter = 'all' | 'pending' | 'success' | 'failed';

export interface GenerationStats {
  total: number;
  success: number;
  failed: number;
}

interface UseUserGenerationsListReturn {
  // Data
  generations: UserGeneration[];
  filteredAndSortedGenerations: UserGeneration[];
  userCache: Record<string, User>;
  planCache: Record<string, SubscriptionPlan>;
  stats: GenerationStats;
  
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
  userFilter: string;
  hasActiveFilters: boolean;
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  setStatusFilter: (filter: StatusFilter) => void;
  setUserFilter: (userId: string) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;
  loadMore: () => Promise<void>;
  
  // CRUD operations
  handleView: (generation: UserGeneration) => void;
  handleDeleteClick: (generation: UserGeneration) => void;
  handleDeleteConfirm: () => Promise<void>;
  
  // Delete modal
  deleteModal: {
    isOpen: boolean;
    generation: UserGeneration | null;
  };
  setDeleteModal: (modal: { isOpen: boolean; generation: UserGeneration | null }) => void;
  
  // Utilities
  formatTimestamp: (timestamp: any) => string | null;
  getStatusColor: (status: string) => string;
  getStatusBadge: (status: string) => string;
}

const ITEMS_PER_PAGE = 10;
// Safety cap on how many raw Firestore reads a single "page" request can trigger
// while topping up a page that's mostly/fully test-user data
const MAX_BACKFILL_ITERATIONS = 20;

export function useUserGenerationsList(): UseUserGenerationsListReturn {
  const router = useRouter();
  const { isTestMode, testUserIds, filterTestUsers } = useTestModeFilter();

  // Data states
  const [generations, setGenerations] = useState<UserGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [planCache, setPlanCache] = useState<Record<string, SubscriptionPlan>>({});
  
  // Pagination states
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [stats, setStats] = useState<GenerationStats>({ total: 0, success: 0, failed: 0 });
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [userFilter, setUserFilter] = useState<string>('all');
  
  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    generation: UserGeneration | null;
  }>({
    isOpen: false,
    generation: null,
  });

  // Fetches a full page of non-test-user generations, transparently pulling extra
  // raw batches (and advancing the cursor each time) when a batch is partly/fully
  // test-user data, so the admin always sees a full page when Test Mode is off.
  const fetchVisibleGenerationsPage = useCallback(
    async (
      targetCount: number,
      startCursor: QueryDocumentSnapshot<DocumentData> | undefined,
      filters: UserGenerationsFilter
    ): Promise<{
      generations: UserGeneration[];
      lastDoc: QueryDocumentSnapshot<DocumentData> | null;
      hasMore: boolean;
    }> => {
      let collected: UserGeneration[] = [];
      let cursor = startCursor;
      let exhausted = false;
      let iterations = 0;

      while (collected.length < targetCount && !exhausted && iterations < MAX_BACKFILL_ITERATIONS) {
        const result = await getPaginatedUserGenerations(targetCount, cursor, filters);
        iterations++;
        cursor = result.lastDoc ?? undefined;

        if (result.generations.length < targetCount) {
          exhausted = true;
        }
        if (result.generations.length === 0) {
          break;
        }

        const visible = isTestMode
          ? result.generations
          : result.generations.filter((g) => !testUserIds.has(g.userId));
        collected = collected.concat(visible);
      }

      return { generations: collected, lastDoc: cursor ?? null, hasMore: !exhausted };
    },
    [isTestMode, testUserIds]
  );

  const fetchUsersAndPlans = async (newGenerations: UserGeneration[]) => {
    // Collect missing user IDs
    const userIdsToFetch = newGenerations
      .map((g) => g.userId)
      .filter((id) => !userCache[id]);

    const uniqueUserIds = [...new Set(userIdsToFetch)];

    if (uniqueUserIds.length > 0) {
      try {
        const users = await getUsersByIds(uniqueUserIds);
        const newUserCache = { ...userCache };
        users.forEach((user) => {
          newUserCache[user.id] = user;
        });
        setUserCache(newUserCache);
      } catch (err) {
        console.error('Error fetching users:', err);
      }
    }

    // Collect missing plan IDs
    const planIdsToFetch = newGenerations
      .map((g) => g.planId)
      .filter((id): id is string => !!id && !planCache[id]);

    const uniquePlanIds = [...new Set(planIdsToFetch)];

    if (uniquePlanIds.length > 0) {
      try {
        const allPlans = await getAllSubscriptionPlans();
        const newPlanCache = { ...planCache };
        allPlans.forEach((plan) => {
          if (uniquePlanIds.includes(plan.id)) {
            newPlanCache[plan.id] = plan;
          }
        });
        setPlanCache(newPlanCache);
      } catch (err) {
        console.error('Error fetching plans:', err);
      }
    }
  };

  // Fetch global stats (re-fetch when Test Mode changes so totals stay accurate)
  useEffect(() => {
    async function fetchStats() {
      try {
        const globalStats = await getGlobalGenerationStats(
          undefined,
          isTestMode ? undefined : testUserIds
        );
        setStats(globalStats);
      } catch (err) {
        console.error('Error fetching global stats:', err);
      }
    }
    fetchStats();
  }, [isTestMode, testUserIds]);

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      let finalUserId = 'all';

      // If search query looks like an email, fetch the user ID server-side
      if (debouncedSearchQuery.includes('@')) {
        const { getUserByEmail } = await import('@/lib/services/user.service');
        const user = await getUserByEmail(debouncedSearchQuery.trim().toLowerCase());
        if (user) {
          finalUserId = user.id;
          // Add this user to cache early so UI renders name immediately
          setUserCache(prev => ({ ...prev, [user.id]: user }));
        } else {
          // Email not found in DB
          setGenerations([]);
          setLastDoc(null);
          setHasMore(false);
          setLoading(false);
          return;
        }
      }

      const filters = {
        status: statusFilter,
        userId: finalUserId,
        sortField,
        sortOrder
      };

      const result = await fetchVisibleGenerationsPage(ITEMS_PER_PAGE, undefined, filters);

      setGenerations(result.generations);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);

      await fetchUsersAndPlans(result.generations);
    } catch (err: any) {
      console.error('Error fetching generations:', err);
      // Handle Firebase index errors gracefully
      if (err.message?.includes('requires an index')) {
        setError('This filter combination requires a database index. Please reset filters.');
      } else {
        setError('Failed to load user generations');
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearchQuery, sortField, sortOrder, fetchVisibleGenerationsPage]);

  const loadMore = async () => {
    if (!hasMore || loadingMore || !lastDoc) return;

    try {
      setLoadingMore(true);
      
      let finalUserId = 'all';

      // If search query looks like an email, fetch the user ID server-side
      if (debouncedSearchQuery.includes('@')) {
        const { getUserByEmail } = await import('@/lib/services/user.service');
        const user = await getUserByEmail(debouncedSearchQuery.trim().toLowerCase());
        if (user) {
          finalUserId = user.id;
        } else {
          setLoadingMore(false);
          return;
        }
      }

      const filters = {
        status: statusFilter,
        userId: finalUserId,
        sortField,
        sortOrder
      };

      const result = await fetchVisibleGenerationsPage(ITEMS_PER_PAGE, lastDoc, filters);

      setGenerations(prev => [...prev, ...result.generations]);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);

      await fetchUsersAndPlans(result.generations);
    } catch (err) {
      console.error('Error loading more generations:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  // Re-fetch when server-side filters change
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
      case 'failed':
        return 'text-red-600 bg-red-50';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusBadge = (status: string): string => {
    switch (status) {
      case 'success':
        return 'Success';
      case 'failed':
        return 'Failed';
      case 'pending':
        return 'Pending';
      default:
        return status;
    }
  };

  // Navigation handlers
  const handleView = (generation: UserGeneration) => {
    router.push(`/user-generations/view/${generation.id}`);
  };

  const handleDeleteClick = (generation: UserGeneration) => {
    setDeleteModal({
      isOpen: true,
      generation,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.generation) return;

    try {
      await deleteUserGeneration(deleteModal.generation.id);
      setDeleteModal({ isOpen: false, generation: null });
      await loadInitialData();
    } catch (err) {
      console.error('Error deleting generation:', err);
      setError('Failed to delete generation');
    }
  };

  // Sorting handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc'); // Default to desc for new fields
    }
  };

  // Local Filter: Only applied to loaded generations based on SearchQuery
  const filteredAndSortedGenerations = useMemo(() => {
    let filtered = filterTestUsers(generations, (g) => g.userId);

    // Search filter (Client-Side Only)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((gen) => {
        const user = userCache[gen.userId];
        return (
          (gen.promptText || '').toLowerCase().includes(query) ||
          (user?.name || '').toLowerCase().includes(query) ||
          (user?.email || '').toLowerCase().includes(query) ||
          gen.id.toLowerCase().includes(query)
        );
      });
    }

    return filtered;
  }, [generations, searchQuery, userCache, filterTestUsers]);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSortField('createdAt');
    setSortOrder('desc');
    setStatusFilter('all');
    setUserFilter('all');
  };

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      statusFilter !== 'all' ||
      userFilter !== 'all' ||
      sortField !== 'createdAt' ||
      sortOrder !== 'desc'
    );
  }, [searchQuery, statusFilter, userFilter, sortField, sortOrder]);

  return {
    // Data
    generations,
    filteredAndSortedGenerations,
    userCache,
    planCache,
    stats,
    
    // Loading states
    loading,
    loadingMore,
    error,
    hasMore,
    
    // Filter states
    searchQuery,
    sortField,
    sortOrder,
    statusFilter,
    userFilter,
    hasActiveFilters,
    
    // Actions
    setSearchQuery,
    setSortField,
    setSortOrder,
    setStatusFilter,
    setUserFilter,
    handleSort,
    clearFilters,
    loadMore,
    
    // CRUD operations
    handleView,
    handleDeleteClick,
    handleDeleteConfirm,
    
    // Delete modal
    deleteModal,
    setDeleteModal,
    
    // Utilities
    formatTimestamp,
    getStatusColor,
    getStatusBadge,
  };
}
