import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { getUserById, updateUser } from '@/lib/services/user.service';
import { UpdateUserInput } from '@/lib/types/user.types';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { ImageMap } from '@/lib/types/common.types';
import { getImageUrl } from '@/lib/utils/image.utils';
import { NotificationPreferences } from '@/lib/types/user.types';
import {
  updateUserNotificationPreferences
} from '@/lib/services/user-settings.service';
import { useTestModeContext } from '@/lib/contexts/TestModeContext';

interface FormData extends Omit<UpdateUserInput, 'image'> {
  image: ImageMap | string | undefined;
}

interface UseEditUserFormReturn {
  loading: boolean;
  saving: boolean;
  error: string | null;
  formData: FormData;
  notificationPreferences: NotificationPreferences;
  imageUploadRef: React.RefObject<ImageUploadRef | null>;
  originalRole: string;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handlePreferenceChange: (id: keyof NotificationPreferences, value: boolean) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
}

export function useEditUserForm(userId: string): UseEditUserFormReturn {
  const router = useRouter();
  const { refreshTestUserIds } = useTestModeContext();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalRole, setOriginalRole] = useState<string>('user');
  const [initialImage, setInitialImage] = useState<ImageMap | string | null>(null);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>({
    imageGeneration: true,
    contentUpdate: true,
  });
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    language: 'en',
    provider: 'google',
    photoURL: '',
    image: '',
    role: 'user',
    password: '',
    confirmPassword: '',
    generatedCount: 0,
    currentPeriodCount: 0,
    weeklyGenerationCount: 0,
    topupRemainingCount: 0,
    topupLinkedSubscriptionId: '',
    country: '',
    bonusImage: 0,
    bonusImageCount: 0,
    hasReceivedReviewBonus: false,
    isTestUser: false,
  });

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const user = await getUserById(userId);
      if (user) {
        setOriginalRole(user.role || 'user');
        setFormData({
          name: user.name,
          email: user.email,
          language: user.language,
          provider: user.provider,
          image: user.image || user.photoURL,
          role: user.role || 'user',
          password: '',
          confirmPassword: '',
          generatedCount: user.generatedCount || 0,
          currentPeriodCount: user.currentPeriodCount || 0,
          weeklyGenerationCount: user.weeklyGenerationCount || 0,
          topupRemainingCount: user.topupRemainingCount || 0,
          topupLinkedSubscriptionId: user.topupLinkedSubscriptionId || '',
          country: user.country || '',
          bonusImage: user.bonusImage || 0,
          bonusImageCount: user.bonusImageCount || 0,
          hasReceivedReviewBonus: user.hasReceivedReviewBonus || false,
          isTestUser: user.isTestUser || false,
        });
        setInitialImage(user.image || user.photoURL || null);

        // Set notification preferences directly from user data
        const prefs = user.notificationPreferences || {
          imageGeneration: true,
          contentUpdate: true,
        };
        setNotificationPreferences(prefs);
      } else {
        setError('User not found');
      }
    } catch (err) {
      console.error('Error fetching user:', err);
      setError('Failed to load user');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const isCheckbox = (e.target as HTMLInputElement).type === 'checkbox';
    setFormData((prev) => ({
      ...prev,
      [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handlePreferenceChange = (id: keyof NotificationPreferences, value: boolean) => {
    setNotificationPreferences((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (!formData.name?.trim()) {
        throw new Error('Name is required');
      }
      if (!formData.email?.trim()) {
        throw new Error('Email is required');
      }
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        throw new Error('Invalid email format');
      }

      const isChangingToAdmin = originalRole !== 'admin' && formData.role === 'admin';
      const isStayingAdmin = originalRole === 'admin' && formData.role === 'admin';

      if (isChangingToAdmin) {
        if (!formData.password) {
          throw new Error('Password is required when changing role to admin');
        }
        if (formData.password.length < 8) {
          throw new Error('Password must be at least 8 characters long');
        }
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
      } else if (isStayingAdmin && formData.password) {
        if (formData.password.length < 8) {
          throw new Error('Password must be at least 8 characters long');
        }
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
      }

      // Handle file upload if needed
      let finalImage: ImageMap | undefined;
      
      // If a new file is selected, upload it and get the ImageMap
      if (imageUploadRef.current?.getFile()) {
        finalImage = await imageUploadRef.current.uploadFile();
      } 
      // If no new file, but we already have an ImageMap in state
      else if (formData.image && typeof formData.image !== 'string') {
        finalImage = formData.image;
      }
      // Fallback: If it's a string URL (not __FILE_SELECTED__), handle as non-S3
      else if (formData.photoURL && typeof formData.photoURL === 'string' && !formData.photoURL.startsWith('__FILE_SELECTED__')) {
        finalImage = {
          isS3: false,
          key: '',
          url: formData.photoURL
        };
      }

      const updateData: UpdateUserInput = {
        name: formData.name,
        email: formData.email,
        language: formData.language,
        provider: formData.provider,
        photoURL: finalImage?.url || '',
        image: finalImage,
        role: formData.role,
        generatedCount: Number(formData.generatedCount),
        currentPeriodCount: Number(formData.currentPeriodCount),
        weeklyGenerationCount: Number(formData.weeklyGenerationCount),
        topupRemainingCount: Number(formData.topupRemainingCount),
        topupLinkedSubscriptionId: formData.topupLinkedSubscriptionId,
        country: formData.country,
        bonusImage: Number(formData.bonusImage),
        bonusImageCount: Number(formData.bonusImageCount),
        hasReceivedReviewBonus: Boolean(formData.hasReceivedReviewBonus),
        isTestUser: Boolean(formData.isTestUser),
      };

      if (formData.role === 'admin' && formData.password) {
        const hashedPassword = await bcrypt.hash(formData.password, 10);
        updateData.password = hashedPassword;
      }

      delete updateData.confirmPassword;

      await updateUser(userId, updateData);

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

      // Update notification preferences
      await updateUserNotificationPreferences(userId, notificationPreferences);

      // Keep Test Mode's test-user set in sync with this change
      await refreshTestUserIds();

      router.push('/users');
    } catch (err: any) {
      console.error('Error updating user:', err);
      setError(err.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push('/users');
  };

  return {
    loading,
    saving,
    error,
    formData,
    notificationPreferences,
    imageUploadRef,
    originalRole,
    handleChange,
    handlePreferenceChange,
    handleSubmit,
    handleCancel,
  };
}
