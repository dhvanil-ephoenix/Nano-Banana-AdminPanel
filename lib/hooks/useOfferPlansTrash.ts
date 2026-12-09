import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { OfferPlan } from '@/lib/types/offer-plan.types';
import { User } from '@/lib/types/user.types';
import { getDeletedOfferPlans, restoreOfferPlan, permanentlyDeleteOfferPlan } from '@/lib/services/offer-plan.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';

export function useOfferPlansTrash() {
  const router = useRouter();
  const { showToast } = useToast();

  const [plans, setPlans] = useState<OfferPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [searchQuery, setSearchQuery] = useState('');
  
  const [restoreModal, setRestoreModal] = useState<{ isOpen: boolean; plan: OfferPlan | null }>({
    isOpen: false,
    plan: null,
  });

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
      const plansData = await getDeletedOfferPlans();
      setPlans(plansData);
    } catch (err) {
      console.error('Error fetching data:', err);
      showToast('Failed to load deleted offer plans', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...plans.map(p => p.createdBy),
          ...plans.map(p => p.updatedBy).filter(Boolean) as string[],
          ...plans.map(p => p.deletedBy).filter(Boolean) as string[]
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

  const handleRestoreClick = (plan: OfferPlan) => {
    setRestoreModal({ isOpen: true, plan });
  };

  const handleRestoreConfirm = async () => {
    if (!restoreModal.plan) return;

    try {
      await restoreOfferPlan(restoreModal.plan.id);
      setRestoreModal({ isOpen: false, plan: null });
      await fetchData();
      showToast('Offer plan restored successfully', 'success');
    } catch (err) {
      console.error('Error restoring offer plan:', err);
      showToast('Failed to restore offer plan', 'error');
    }
  };

  const handleDeleteClick = (plan: OfferPlan) => {
    setDeleteModal({ isOpen: true, plan });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.plan) return;

    try {
      await permanentlyDeleteOfferPlan(deleteModal.plan.id);
      setDeleteModal({ isOpen: false, plan: null });
      await fetchData();
      showToast('Offer plan permanently deleted', 'success');
    } catch (err) {
      console.error('Error permanently deleting offer plan:', err);
      showToast('Failed to permanently delete offer plan', 'error');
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

    return filtered;
  }, [plans, searchQuery]);

  return {
    plans,
    filteredPlans,
    userCache,
    loading,
    searchQuery,
    setSearchQuery,
    handleRestoreClick,
    handleRestoreConfirm,
    restoreModal,
    setRestoreModal,
    handleDeleteClick,
    handleDeleteConfirm,
    deleteModal,
    setDeleteModal,
    fetchUserName,
  };
}
