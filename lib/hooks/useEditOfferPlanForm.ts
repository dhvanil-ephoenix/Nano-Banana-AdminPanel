import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { UpdateOfferPlanInput } from '@/lib/types/offer-plan.types';
import { getOfferPlanById, updateOfferPlan } from '@/lib/services/offer-plan.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';
import { OfferPlanFormData } from './useAddOfferPlanForm';

export function useEditOfferPlanForm(id: string) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuth();

  const imageUploadRef = useRef<{ getFile: () => File | null; uploadFile: () => Promise<any>; reset: () => void } | null>(null);

  const [formData, setFormData] = useState<OfferPlanFormData | null>(null);
  const [initialImage, setInitialImage] = useState<any>(null);
  const [featureInput, setFeatureInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchOfferPlan();
    }
  }, [id]);

  const fetchOfferPlan = async () => {
    try {
      setLoading(true);
      const plan = await getOfferPlanById(id);
      
      if (!plan) {
        showToast('Offer plan not found', 'error');
        router.push('/offer-plan');
        return;
      }


      setFormData({
        name: plan.name,
        bgImage: plan.bgImage,
        badgeText: plan.badgeText,
        title: plan.title,
        subtitle: plan.subtitle,
        price: plan.price,
        originalPrice: plan.originalPrice || 0,
        promptLimit: plan.promptLimit,
        features: plan.features || [],
        buttonText: plan.buttonText || '',
        googleProductId: plan.googleProductId || '',
        order: plan.order || 0,
        status: plan.status as 'active' | 'draft',
        timeLimit: plan.timeLimit || 24,
        showAfter: plan.showAfter || 0,
      });
      setInitialImage(plan.bgImage);

    } catch (err) {
      console.error('Error fetching offer plan:', err);
      showToast('Failed to fetch offer plan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => prev ? ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }) : null);
  };

  const handleAddFeature = () => {
    if (featureInput.trim() && formData) {
      const newFeatures = featureInput
        .split(',')
        .map(f => f.trim())
        .filter(f => f && !formData.features.includes(f));
        
      if (newFeatures.length > 0) {
        setFormData({
          ...formData,
          features: [...formData.features, ...newFeatures]
        });
      }
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (indexToRemove: number) => {
    if (formData) {
      setFormData({
        ...formData,
        features: formData.features.filter((_, index) => index !== indexToRemove)
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !formData) return;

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

      // Upload new image if selected
      let finalImage = initialImage;
      if (imageUploadRef.current?.getFile()) {
        finalImage = await imageUploadRef.current.uploadFile();
      } else if (formData.bgImage && typeof formData.bgImage !== 'string') {
        finalImage = formData.bgImage;
      } else if (typeof formData.bgImage === 'string' && !formData.bgImage.startsWith('__FILE_SELECTED__')) {
        finalImage = {
          isS3: false,
          key: '',
          url: formData.bgImage
        };
      }

      const planData: UpdateOfferPlanInput = {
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
        updatedBy: user.id,
      };

      await updateOfferPlan(id, planData);

      // Cleanup old S3 image if replaced
      const initialUrl = typeof initialImage === 'string' ? initialImage : initialImage?.url;
      const isInitialS3 = (typeof initialImage === 'object' && initialImage?.isS3) || 
                          (initialUrl?.includes('amazonaws.com')) || 
                          (initialUrl?.includes('cloudfront.net'));

      if (initialUrl && finalImage?.url !== initialUrl && isInitialS3) {
        try {
          await fetch(`/api/upload?url=${encodeURIComponent(initialUrl)}`, {
            method: 'DELETE',
          });
        } catch (s3Error) {
          console.error('Error deleting old image from S3:', s3Error);
        }
      }
      
      showToast('Offer plan updated successfully', 'success');
      router.push('/offer-plan');
    } catch (err: any) {
      console.error('Error updating offer plan:', err);
      setError(err.message || 'Failed to update offer plan');
      showToast(err.message || 'Failed to update offer plan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return {
    loading,
    saving,
    error,
    formData,
    setFormData,
    imageUploadRef,
    featureInput,
    setFeatureInput,
    handleChange,
    handleAddFeature,
    handleRemoveFeature,
    handleSubmit,
    handleCancel,
  };
}
