import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CreateUserInput } from '@/lib/types/user.types';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { ImageMap } from '@/lib/types/common.types';

interface FormData extends Omit<CreateUserInput, 'image'> {
  image: ImageMap | string | undefined;
}

interface UseAddUserFormReturn {
  loading: boolean;
  error: string | null;
  formData: FormData;
  imageUploadRef: React.RefObject<ImageUploadRef | null>;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
}

export function useAddUserForm(): UseAddUserFormReturn {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    language: 'en',
    provider: 'manual',
    photoURL: '',
    role: 'user',
    password: '',
    confirmPassword: '',
    generatedCount: 0,
    currentPeriodCount: 0,
    weeklyGenerationCount: 0,
    topupRemainingCount: 0,
    country: '',
    image: undefined,
    isTestUser: false,
  });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!formData.name.trim()) {
        throw new Error('Name is required');
      }
      if (!formData.email.trim()) {
        throw new Error('Email is required');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        throw new Error('Invalid email format');
      }

      if (formData.role === 'admin') {
        if (!formData.password) {
          throw new Error('Password is required for admin users');
        }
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

      const requestData: any = {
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
        country: formData.country,
        isTestUser: !!formData.isTestUser,
      };

      if (formData.role === 'admin' && formData.password) {
        requestData.password = formData.password;
      }

      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to create user');
      }

      router.push('/users');
    } catch (err: any) {
      console.error('Error creating user:', err);
      setError(err.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/users');
  };

  return {
    loading,
    error,
    formData,
    imageUploadRef,
    handleChange,
    handleSubmit,
    handleCancel,
  };
}
