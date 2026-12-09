import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { OfferPlan } from '@/lib/types/offer-plan.types';
import { User } from '@/lib/types/user.types';
import { getAllOfferPlans, softDeleteOfferPlan } from '@/lib/services/offer-plan.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';

export function useOfferPlansList() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user: currentUser } = useAuth();

  const [plans, setPlans] = useState<OfferPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; plan: OfferPlan | null }>({
    isOpen: false,
    plan: null,
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (plans.length > 0) {
      fetchAllUsers();
    }
  }, [plans]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const plansData = await getAllOfferPlans();
      setPlans(plansData);
    } catch (err) {
      console.error('Error fetching data:', err);
      showToast('Failed to load offer plans', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...plans.map(p => p.createdBy),
          ...plans.map(p => p.updatedBy).filter(Boolean) as string[]
        ])
      ];

      const users = await getUsersByIds(uniqueUserIds);
      const userMap = users.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>);

      setUserCache(userMap);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchUserName = async (userId: string): Promise<string> => {
    if (!userId) return 'Unknown';
    if (userCache[userId]) return userCache[userId].name;

    try {
      // If not in cache, try to fetch it
      const users = await getUsersByIds([userId]);
      if (users.length > 0) {
        setUserCache(prev => ({ ...prev, [userId]: users[0] }));
        return users[0].name;
      }
      return 'Unknown Admin';
    } catch (error) {
      return 'Unknown Admin';
    }
  };

  const handleAddPlan = () => {
    router.push('/offer-plan/add');
  };

  const handleView = (plan: OfferPlan) => {
    router.push(`/offer-plan/view/${plan.id}`);
  };

  const handleEdit = (plan: OfferPlan) => {
    router.push(`/offer-plan/edit/${plan.id}`);
  };

  const handleDeleteClick = (plan: OfferPlan) => {
    setDeleteModal({ isOpen: true, plan });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.plan) return;

    try {
      const currentUserId = currentUser?.id || '';
      await softDeleteOfferPlan(deleteModal.plan.id, currentUserId);
      setDeleteModal({ isOpen: false, plan: null });
      await fetchData();
      showToast('Offer plan deleted successfully', 'success');
    } catch (err) {
      console.error('Error deleting offer plan:', err);
      showToast('Failed to delete offer plan', 'error');
    }
  };

  const filteredPlans = useMemo(() => {
    let filtered = [...plans];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((plan) => 
        plan.name.toLowerCase().includes(query) ||
        plan.title.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((plan) => plan.status === statusFilter);
    }

    // Sort by order
    filtered.sort((a, b) => (a.order || 0) - (b.order || 0));

    return filtered;
  }, [plans, searchQuery, statusFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  return {
    plans,
    filteredPlans,
    userCache,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    clearFilters,
    handleAddPlan,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    deleteModal,
    setDeleteModal,
    fetchUserName,
  };
}
