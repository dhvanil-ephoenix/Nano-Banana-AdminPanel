import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createTopupPlan } from '@/lib/services/topup-plan.service';
import { CreateTopupPlanInput } from '@/lib/types/topup-plan.types';
import { useAuth } from '@/lib/hooks/useAuth';

interface FormData {
  name: string;
  price: string;
  currency: string;
  promptLimit: number;
  features: string[];
  isActive: boolean;
  order: number;
  googleProductId: string;
}

interface UseAddTopupPlanFormReturn {
  loading: boolean;
  error: string | null;
  formData: FormData;
  newFeature: string;
  setNewFeature: (value: string) => void;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleAddFeature: () => void;
  handleRemoveFeature: (index: number) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
}

export function useAddTopupPlanForm(): UseAddTopupPlanFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newFeature, setNewFeature] = useState('');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    price: '',
    currency: 'INR',
    promptLimit: 0,
    features: [],
    isActive: true,
    order: 0,
    googleProductId: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (name === 'promptLimit' || name === 'order') {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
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

      await createTopupPlan({
        ...formData,
        createdBy: user.id,
      });
      router.push('/topup-plan');
    } catch (err: any) {
      console.error('Error creating topup plan:', err);
      setError(err.message || 'Failed to create topup plan');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/topup-plan');
  };

  return {
    loading,
    error,
    formData,
    newFeature,
    setNewFeature,
    handleChange,
    handleAddFeature,
    handleRemoveFeature,
    handleSubmit,
    handleCancel,
  };
}
