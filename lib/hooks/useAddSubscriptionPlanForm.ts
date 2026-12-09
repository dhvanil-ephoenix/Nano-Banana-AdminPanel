import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { createSubscriptionPlan } from '@/lib/services/subscription-plan.service';
import { CreateSubscriptionPlanInput } from '@/lib/types/subscription-plan.types';
import { useAuth } from '@/lib/hooks/useAuth';

interface FormData {
  name: string;
  price: string;
  currency: string;
  durationDays: number;
  generationLimit: number;
  weeklyLimit: number;
  features: string[];
  isActive: boolean;
  order: number;
  googleProductId: string;
}

interface UseAddSubscriptionPlanFormReturn {
  loading: boolean;
  error: string | null;
  formData: FormData;
  recommendedWeeklyLimit: number;
  newFeature: string;
  setNewFeature: (value: string) => void;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleAddFeature: () => void;
  handleRemoveFeature: (index: number) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
}

export function useAddSubscriptionPlanForm(): UseAddSubscriptionPlanFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newFeature, setNewFeature] = useState('');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    price: '',
    currency: 'INR',
    durationDays: 30,
    generationLimit: 0,
    weeklyLimit: 0,
    features: [],
    isActive: true,
    order: 0,
    googleProductId: '',
  });

  // Auto-calculate recommended weekly limit whenever generationLimit or durationDays changes
  const recommendedWeeklyLimit = useMemo(() => {
    if (!formData.durationDays || formData.durationDays <= 0) return 0;
    return Math.round((formData.generationLimit / formData.durationDays) * 7);
  }, [formData.generationLimit, formData.durationDays]);

  // Sync weeklyLimit to the recommendation automatically
  useEffect(() => {
    setFormData((prev) => ({ ...prev, weeklyLimit: recommendedWeeklyLimit }));
  }, [recommendedWeeklyLimit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else if (name === 'durationDays' || name === 'generationLimit' || name === 'order' || name === 'weeklyLimit') {
      setFormData((prev) => ({
        ...prev,
        [name]: parseInt(value) || 0,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setFormData((prev) => ({
        ...prev,
        features: [...prev.features, newFeature.trim()],
      }));
      setNewFeature('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!formData.name.trim()) {
        throw new Error('Plan name is required');
      }
      if (!formData.price.trim()) {
        throw new Error('Price is required');
      }

      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      await createSubscriptionPlan({
        ...formData,
        createdBy: user.id,
      });
      router.push('/subscription-plan');
    } catch (err: any) {
      console.error('Error creating plan:', err);
      setError(err.message || 'Failed to create subscription plan');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/subscription-plan');
  };

  return {
    loading,
    error,
    formData,
    recommendedWeeklyLimit,
    newFeature,
    setNewFeature,
    handleChange,
    handleAddFeature,
    handleRemoveFeature,
    handleSubmit,
    handleCancel,
  };
}
