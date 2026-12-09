import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createCategory, createSubcategory, getMaxCategoryOrder } from '@/lib/services/category.service';
import { CreateCategoryInput, CreateSubcategoryInput } from '@/lib/types/category.types';
import { useAuth } from '@/lib/hooks/useAuth';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { useToast } from '@/components/shared/Toast';
import { ImageMap } from '@/lib/types/common.types';
import { normalizeTags, processTagsInput } from '@/lib/utils/tags';

interface SubcategoryFormData {
  name: string;
  order: number;
}

interface FormData {
  name: string;
  tags: string[];
  image: ImageMap | string | undefined;
  order: number;
  defaultOrder?: number;
  shuffleLock: boolean;
  searchCount: string | number;
  subcategories: SubcategoryFormData[];
}

interface UseAddCategoryFormReturn {
  loading: boolean;
  formData: FormData;
  imageUploadRef: React.RefObject<ImageUploadRef | null>;
  tagInput: string;
  setTagInput: (value: string) => void;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleAddTag: () => void;
  handleRemoveTag: (tag: string) => void;
  handleTagInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleSubcategoryChange: (index: number, field: string, value: string) => void;
  addSubcategory: () => void;
  removeSubcategory: (index: number) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
}

export function useAddCategoryForm(): UseAddCategoryFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  // Ref guard: fires synchronously to block concurrent submissions before React re-renders
  const submittingRef = useRef(false);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    tags: [],
    image: undefined,
    order: 0,
    defaultOrder: 0,
    shuffleLock: false,
    searchCount: '0',
    subcategories: [{ name: '', order: 0 }],
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    const fetchMaxOrder = async () => {
      try {
        const maxOrder = await getMaxCategoryOrder();
        setFormData(prev => ({
          ...prev,
          order: maxOrder + 1,
          defaultOrder: maxOrder + 1,
        }));
      } catch (error) {
        console.error('Error fetching max category order:', error);
      }
    };
    
    fetchMaxOrder();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'order' || name === 'defaultOrder') ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubcategoryChange = (index: number, field: string, value: string) => {
    setFormData((prev) => {
      const newSubcategories = [...prev.subcategories];
      newSubcategories[index] = {
        ...newSubcategories[index],
        [field]: field === 'order' ? parseInt(value) || 0 : value,
      };
      return { ...prev, subcategories: newSubcategories };
    });
  };

  const handleAddTag = () => {
    const newTags = processTagsInput(tagInput, formData.tags);
    if (newTags.length > 0) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, ...newTags],
      }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const addSubcategory = () => {
    setFormData((prev) => ({
      ...prev,
      subcategories: [...prev.subcategories, { name: '', order: prev.subcategories.length }],
    }));
  };

  const removeSubcategory = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      subcategories: prev.subcategories.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent duplicate submissions — guard fires synchronously before any React re-render
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);

    try {
      // Run all validations before any async work
      if (!formData.name.trim()) {
        showToast('Category name is required', 'error');
        return;
      }

      if (formData.subcategories.length === 0) {
        showToast('At least one subcategory is required', 'error');
        return;
      }

      const hasEmptySubcategory = formData.subcategories.some((sub) => !sub.name.trim());
      if (hasEmptySubcategory) {
        showToast('Subcategories must have a name', 'error');
        return;
      }

      if (!user?.id) {
        showToast('User not authenticated', 'error');
        return;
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
      // Fallback: If it's a string URL (e.g. pasted), convert it
      else if (typeof formData.image === 'string' && !formData.image.startsWith('__FILE_SELECTED__')) {
        finalImage = {
          isS3: false,
          key: '',
          url: formData.image,
        };
      }

      if (!finalImage) {
        throw new Error('Image is required');
      }

      const categoryData: CreateCategoryInput = {
        name: formData.name,
        tags: normalizeTags(formData.tags),
        image: finalImage,
        iconImage: finalImage.url,
        order: formData.order,
        defaultOrder: formData.defaultOrder,
        shuffleLock: formData.shuffleLock,
        searchCount: formData.searchCount,
        createdBy: user.id,
      };

      const categoryId = await createCategory(categoryData);

      await Promise.all(
        formData.subcategories.map((sub) =>
          createSubcategory(categoryId, {
            name: sub.name,
            order: sub.order,
            searchCount: 0,
            createdBy: user.id,
          })
        )
      );

      router.back();
    } catch (err: any) {
      console.error('Error creating category:', err);
      showToast(err.message || 'Failed to create category', 'error');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return {
    loading,
    formData,
    imageUploadRef,
    tagInput,
    setTagInput,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    handleSubcategoryChange,
    addSubcategory,
    removeSubcategory,
    handleSubmit,
    handleCancel,
  };
}
