import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TopupPlan } from '@/lib/types/topup-plan.types';
import { getTopupPlanById } from '@/lib/services/topup-plan.service';
import { getUserById } from '@/lib/services/user.service';

interface UseTopupPlanDetailsReturn {
  loading: boolean;
  error: string | null;
  plan: TopupPlan | null;
  creatorName: string;
  creatorPhoto: string;
  updaterName: string;
  updaterPhoto: string;
  handleBack: () => void;
  handleEdit: () => void;
  formatTimestamp: (timestamp: any) => string;
}

export function useTopupPlanDetails(planId: string): UseTopupPlanDetailsReturn {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<TopupPlan | null>(null);
  const [creatorName, setCreatorName] = useState<string>('Loading...');
  const [creatorPhoto, setCreatorPhoto] = useState<string>('');
  const [updaterName, setUpdaterName] = useState<string>('Loading...');
  const [updaterPhoto, setUpdaterPhoto] = useState<string>('');

  useEffect(() => {
    fetchPlan();
  }, [planId]);

  const fetchPlan = async () => {
    try {
      setLoading(true);
      const planData = await getTopupPlanById(planId);
      if (planData) {
        setPlan(planData);

        if (planData.createdBy) {
          try {
            const creator = await getUserById(planData.createdBy);
            if (creator) {
              setCreatorName(creator.name || 'Unknown Admin');
              setCreatorPhoto(creator.photoURL || '');
            } else {
              setCreatorName('Unknown Admin');
            }
          } catch (err) {
            console.error('Error fetching creator:', err);
            setCreatorName('Unknown Admin');
          }
        } else {
          setCreatorName('Unknown');
        }

        if (planData.updatedBy) {
          try {
            const updater = await getUserById(planData.updatedBy);
            if (updater) {
              setUpdaterName(updater.name || 'Unknown Admin');
              setUpdaterPhoto(updater.photoURL || '');
            } else {
              setUpdaterName('Unknown Admin');
            }
          } catch (err) {
            console.error('Error fetching updater:', err);
            setUpdaterName('Unknown Admin');
          }
        }
      } else {
        setError('Topup plan not found');
      }
    } catch (err) {
      console.error('Error fetching topup plan:', err);
      setError('Failed to load topup plan');
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: any): string => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch (error) {
      return 'N/A';
    }
  };

  const handleBack = () => {
    router.push('/topup-plan');
  };

  const handleEdit = () => {
    router.push(`/topup-plan/edit/${planId}`);
  };

  return {
    loading,
    error,
    plan,
    creatorName,
    creatorPhoto,
    updaterName,
    updaterPhoto,
    handleBack,
    handleEdit,
    formatTimestamp,
  };
}
