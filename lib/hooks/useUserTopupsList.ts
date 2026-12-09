import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserTopup } from '@/lib/types/user-topup.types';
import { TopupPlan } from '@/lib/types/topup-plan.types';
import {
  getAllUserTopups,
  deleteUserTopup,
  toggleTopupActive,
} from '@/lib/services/user-topup.service';
import { getAllTopupPlans } from '@/lib/services/topup-plan.service';
import { getUserById } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';
import { useTestModeFilter } from '@/lib/hooks/useTestModeFilter';

interface UseUserTopupsListReturn {
  // Data
  topups: UserTopup[];
  plans: TopupPlan[];
  filteredAndSortedTopups: UserTopup[];

  // Loading states
  loading: boolean;
  error: string | null;

  // Filter states
  searchQuery: string;
  sortField: string;
  sortOrder: 'asc' | 'desc';
  planFilter: string;
  statusFilter: string;
  paymentMethodFilter: string;
  hasActiveFilters: boolean;

  // Actions
  setSearchQuery: (value: string) => void;
  setPlanFilter: (value: string) => void;
  setStatusFilter: (value: string) => void;
  setPaymentMethodFilter: (value: string) => void;
  handleSort: (field: string) => void;
  clearFilters: () => void;

  // CRUD operations
  handleDeleteClick: (topup: UserTopup) => void;
  handleDeleteConfirm: () => Promise<void>;
  handleToggleActive: (topupId: string, isActive: boolean) => Promise<void>;

  // Delete modal
  deleteModal: {
    isOpen: boolean;
    topup: UserTopup | null;
  };
  setDeleteModal: (modal: { isOpen: boolean; topup: UserTopup | null }) => void;

  // Utilities
  getUserName: (userId: string) => string;
  getPlanName: (planId: string) => string;
  formatTimestamp: (timestamp: any) => string | null;
}

export function useUserTopupsList(): UseUserTopupsListReturn {
  const router = useRouter();
  const { showToast } = useToast();
  const { filterTestUsers } = useTestModeFilter();

  const [topups, setTopups] = useState<UserTopup[]>([]);
  const [plans, setPlans] = useState<TopupPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cache
  const [userNameCache, setUserNameCache] = useState<Record<string, string>>({});

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('purchaseDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('');

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    topup: UserTopup | null;
  }>({
    isOpen: false,
    topup: null,
  });

  useEffect(() => {
    fetchData();
  }, []);

  // Pre-load user names after topups are fetched
  useEffect(() => {
    if (topups.length === 0) return;
    const uniqueUserIds = [...new Set(topups.map((t) => t.userId))];
    uniqueUserIds.forEach((id) => {
      if (!userNameCache[id]) {
        getUserById(id)
          .then((user) => {
            setUserNameCache((prev) => ({
              ...prev,
              [id]: user?.name || user?.email || 'Unknown User',
            }));
          })
          .catch(() => {
            setUserNameCache((prev) => ({ ...prev, [id]: 'Unknown User' }));
          });
      }
    });
  }, [topups]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [topupsData, plansData] = await Promise.all([
        getAllUserTopups(),
        getAllTopupPlans(),
      ]);
      setTopups(topupsData);
      setPlans(plansData);
    } catch (err) {
      console.error('Error fetching user topups:', err);
      setError('Failed to load user topups');
    } finally {
      setLoading(false);
    }
  };

  const getUserName = (userId: string): string => {
    return userNameCache[userId] || userId;
  };

  const getPlanName = (planId: string): string => {
    return plans.find((p) => p.id === planId)?.name || planId;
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

  const hasActiveFilters =
    searchQuery !== '' ||
    planFilter !== '' ||
    statusFilter !== '' ||
    paymentMethodFilter !== '';

  const filteredAndSortedTopups = filterTestUsers(topups, (t) => t.userId)
    .filter((topup) => {
      const userName = getUserName(topup.userId).toLowerCase();
      const planName = getPlanName(topup.planId).toLowerCase();
      const query = searchQuery.toLowerCase();

      if (
        query &&
        !userName.includes(query) &&
        !planName.includes(query) &&
        !topup.transactionId.toLowerCase().includes(query)
      ) {
        return false;
      }

      if (planFilter && topup.planId !== planFilter) return false;

      if (statusFilter === 'active' && !topup.isActive) return false;
      if (statusFilter === 'inactive' && topup.isActive) return false;

      if (paymentMethodFilter && topup.paymentMethod !== paymentMethodFilter) return false;

      return true;
    })
    .sort((a, b) => {
      let aVal: any = a[sortField as keyof UserTopup];
      let bVal: any = b[sortField as keyof UserTopup];

      if (sortField === 'purchaseDate') {
        aVal = aVal?.toMillis ? aVal.toMillis() : 0;
        bVal = bVal?.toMillis ? bVal.toMillis() : 0;
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setPlanFilter('');
    setStatusFilter('');
    setPaymentMethodFilter('');
  };

  const handleDeleteClick = (topup: UserTopup) => {
    setDeleteModal({ isOpen: true, topup });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.topup) return;
    try {
      await deleteUserTopup(deleteModal.topup.id);
      setDeleteModal({ isOpen: false, topup: null });
      await fetchData();
    } catch (err) {
      console.error('Error deleting user topup:', err);
      setError('Failed to delete user topup');
    }
  };

  const handleToggleActive = async (topupId: string, isActive: boolean) => {
    // Optimistic client-side update
    setTopups((prev) =>
      prev.map((t) =>
        t.id === topupId ? { ...t, isActive: !isActive } : t
      )
    );

    try {
      await toggleTopupActive(topupId, !isActive);
      showToast(`Topup ${!isActive ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (err) {
      console.error('Error toggling topup status:', err);
      // Revert on failure
      setTopups((prev) =>
        prev.map((t) =>
          t.id === topupId ? { ...t, isActive } : t
        )
      );
      showToast('Failed to update topup status', 'error');
    }
  };

  return {
    topups,
    plans,
    filteredAndSortedTopups,
    loading,
    error,
    searchQuery,
    sortField,
    sortOrder,
    planFilter,
    statusFilter,
    paymentMethodFilter,
    hasActiveFilters,
    setSearchQuery,
    setPlanFilter,
    setStatusFilter,
    setPaymentMethodFilter,
    handleSort,
    clearFilters,
    handleDeleteClick,
    handleDeleteConfirm,
    handleToggleActive,
    deleteModal,
    setDeleteModal,
    getUserName,
    getPlanName,
    formatTimestamp,
  };
}
