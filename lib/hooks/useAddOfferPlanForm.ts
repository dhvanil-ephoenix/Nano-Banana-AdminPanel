import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { CreateOfferPlanInput } from '@/lib/types/offer-plan.types';
import { createOfferPlan } from '@/lib/services/offer-plan.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';

export interface OfferPlanFormData {
  name: string;
  badgeText: string;
  bgImage?: any;
  title: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  promptLimit: number;
  features: string[];
  buttonText: string;
  googleProductId: string;
  order: number;
  status: 'active' | 'draft';
  timeLimit: number;
  showAfter: number;
}

const initialFormData: OfferPlanFormData = {
  name: '',
  badgeText: '',
  title: '',
  subtitle: '',
  price: 0,
  promptLimit: 0,
  features: [],
  buttonText: '',
  googleProductId: '',
  order: 0,
  status: 'draft',
  timeLimit: 24,
  showAfter: 0,
};

export function useAddOfferPlanForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuth();

  const imageUploadRef = useRef<{ getFile: () => File | null; uploadFile: () => Promise<any>; reset: () => void } | null>(null);

  const [formData, setFormData] = useState<OfferPlanFormData>(initialFormData);
  const [featureInput, setFeatureInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleAddFeature = () => {
    if (featureInput.trim()) {
      const newFeatures = featureInput
        .split(',')
        .map(f => f.trim())
        .filter(f => f && !formData.features.includes(f));
        
      if (newFeatures.length > 0) {
        setFormData(prev => ({
          ...prev,
          features: [...prev.features, ...newFeatures]
        }));
      }
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (indexToRemove: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    try {
      setSaving(true);
      setError(null);

      // Validate required fields
      if (!formData.name.trim() || !formData.title.trim() || !formData.subtitle.trim() || !formData.badgeText.trim()) {
        throw new Error('Please fill in all required text fields.');
      }

      if (formData.price < 0 || formData.promptLimit <= 0) {
        throw new Error('Price and prompt limit must be valid positive numbers.');
      }

      if (formData.timeLimit <= 0) {
        throw new Error('Time limit must be greater than 0.');
      }
      if (formData.showAfter < 0) {
        throw new Error('Show after must be a valid number.');
      }

      // Upload background image if selected
      let finalImage: any = undefined;
      if (imageUploadRef.current?.getFile()) {
        finalImage = await imageUploadRef.current.uploadFile();
      }

      const planData: CreateOfferPlanInput = {
        name: formData.name.trim(),
        bgImage: finalImage,
        badgeText: formData.badgeText.trim(),
        title: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        price: formData.price,
        originalPrice: formData.originalPrice || undefined,
        promptLimit: formData.promptLimit,
        features: formData.features,
        buttonText: formData.buttonText.trim() || undefined,
        googleProductId: formData.googleProductId.trim() || undefined,
        order: formData.order,
        status: formData.status,
        timeLimit: formData.timeLimit,
        showAfter: formData.showAfter,
        createdBy: user.id,
      };

      await createOfferPlan(planData);
      
      showToast('Offer plan created successfully', 'success');
      router.push('/offer-plan');
    } catch (err: any) {
      console.error('Error saving offer plan:', err);
      setError(err.message || 'Failed to save offer plan');
      showToast(err.message || 'Failed to save offer plan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return {
    formData,
    setFormData,
    imageUploadRef,
    featureInput,
    setFeatureInput,
    saving,
    error,
    handleChange,
    handleAddFeature,
    handleRemoveFeature,
    handleSubmit,
    handleCancel,
  };
}
