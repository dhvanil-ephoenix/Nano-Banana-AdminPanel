import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { OfferPlan } from '@/lib/types/offer-plan.types';
import { getOfferPlanById } from '@/lib/services/offer-plan.service';
import { getUserById } from '@/lib/services/user.service';

export function useOfferPlanDetails(planId: string) {
  const router = useRouter();

  const [plan, setPlan] = useState<OfferPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creatorName, setCreatorName] = useState<string>('Unknown');
  const [creatorPhoto, setCreatorPhoto] = useState<string>('');
  const [updaterName, setUpdaterName] = useState<string>('Unknown');
  const [updaterPhoto, setUpdaterPhoto] = useState<string>('');

  useEffect(() => {
    if (planId) {
      fetchPlanDetails();
    }
  }, [planId]);

  const fetchPlanDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOfferPlanById(planId);

      if (!data) {
        setError('Offer plan not found');
        return;
      }

      setPlan(data);

      if (data.createdBy) {
        const creator = await getUserById(data.createdBy);
        if (creator) {
          setCreatorName(creator.name || 'Unknown');
          setCreatorPhoto(creator.photoURL || '');
        }
      }

      if (data.updatedBy) {
        const updater = await getUserById(data.updatedBy);
        if (updater) {
          setUpdaterName(updater.name || 'Unknown');
          setUpdaterPhoto(updater.photoURL || '');
        }
      }
    } catch (err) {
      console.error('Error fetching offer plan details:', err);
      setError('Failed to load offer plan details');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/offer-plan');
  };

  const handleEdit = () => {
    router.push(`/offer-plan/edit/${planId}`);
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

  return {
    plan,
    loading,
    error,
    creatorName,
    creatorPhoto,
    updaterName,
    updaterPhoto,
    handleBack,
    handleEdit,
    formatTimestamp,
  };
}
