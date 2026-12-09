import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { TopupPlan } from '@/lib/types/topup-plan.types';
import {
  getAllTopupPlans,
  deleteTopupPlan,
  toggleTopupPlanActive,
} from '@/lib/services/topup-plan.service';
import { getUserById } from '@/lib/services/user.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';

interface UseTopupPlansListReturn {
  // Data
  plans: TopupPlan[];
  userNames: Record<string, string>;

  // Loading states
  loading: boolean;
  error: string | null;

  // CRUD operations
  handleAddPlan: () => void;
  handleView: (plan: TopupPlan) => void;
  handleEdit: (plan: TopupPlan) => void;
  handleDeleteClick: (plan: TopupPlan) => void;
  handleDeleteConfirm: () => Promise<void>;
  handleToggleActive: (planId: string, isActive: boolean) => Promise<void>;

  // Delete modal
  deleteModal: {
    isOpen: boolean;
    plan: TopupPlan | null;
  };
  setDeleteModal: (modal: { isOpen: boolean; plan: TopupPlan | null }) => void;

  // Utilities
  fetchUserName: (userId: string) => Promise<string>;
  formatTimestamp: (timestamp: any) => string | null;
}

export function useTopupPlansList(): UseTopupPlansListReturn {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [plans, setPlans] = useState<TopupPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userNames, setUserNames] = useState<Record<string, string>>({});

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    plan: TopupPlan | null;
  }>({
    isOpen: false,
    plan: null,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllTopupPlans();
      setPlans(data);
    } catch (err) {
      console.error('Error fetching topup plans:', err);
      setError('Failed to load topup plans');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserName = async (userId: string): Promise<string> => {
    if (!userId) return 'Unknown';

    if (userNames[userId]) return userNames[userId];

    try {
      const user = await getUserById(userId);
      const name = user?.name || 'Unknown Admin';
      setUserNames((prev) => ({ ...prev, [userId]: name }));
      return name;
    } catch (error) {
      console.error('Error fetching user:', error);
      return 'Unknown Admin';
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

  const handleAddPlan = () => {
    router.push('/topup-plan/add');
  };

  const handleView = (plan: TopupPlan) => {
    router.push(`/topup-plan/view/${plan.id}`);
  };

  const handleEdit = (plan: TopupPlan) => {
    router.push(`/topup-plan/edit/${plan.id}`);
  };

  const handleDeleteClick = (plan: TopupPlan) => {
    setDeleteModal({ isOpen: true, plan });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.plan) return;

    try {
      await deleteTopupPlan(deleteModal.plan.id);
      setDeleteModal({ isOpen: false, plan: null });
      await fetchPlans();
    } catch (err) {
      console.error('Error deleting topup plan:', err);
      setError('Failed to delete topup plan');
    }
  };

  const handleToggleActive = async (planId: string, isActive: boolean) => {
    const updatedBy = currentUser?.id || 'unknown';
    const updatedAt = Timestamp.now();

    // Optimistic client-side update
    setPlans((prev) =>
      prev.map((plan) =>
        plan.id === planId
          ? { ...plan, isActive: !isActive, updatedBy, updatedAt }
          : plan
      )
    );

    try {
      await toggleTopupPlanActive(planId, !isActive, updatedBy);
      showToast(`Plan ${!isActive ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (err) {
      console.error('Error toggling active status:', err);
      // Revert on failure
      setPlans((prev) =>
        prev.map((plan) =>
          plan.id === planId ? { ...plan, isActive } : plan
        )
      );
      showToast('Failed to update topup plan status', 'error');
    }
  };

  return {
    plans,
    userNames,
    loading,
    error,
    handleAddPlan,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    handleToggleActive,
    deleteModal,
    setDeleteModal,
    fetchUserName,
    formatTimestamp,
  };
}
