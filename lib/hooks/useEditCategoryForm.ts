import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  getCategoryById,
  updateCategory,
  getSubcategories,
  createSubcategory,
  updateSubcategory,
  softDeleteSubcategory,
} from '@/lib/services/category.service';
import { UpdateCategoryInput } from '@/lib/types/category.types';
import { useAuth } from '@/lib/hooks/useAuth';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { ImageMap } from '@/lib/types/common.types';
import { normalizeTags, processTagsInput } from '@/lib/utils/tags';

interface SubcategoryFormData {
  id?: string;
  name: string;
  order: number;
  isNew?: boolean;
  isDeleted?: boolean;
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

interface UseEditCategoryFormReturn {
  loading: boolean;
  saving: boolean;
  error: string | null;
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

export function useEditCategoryForm(categoryId: string): UseEditCategoryFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const [originalSubcategories, setOriginalSubcategories] = useState<SubcategoryFormData[]>([]);
  const [originalCategoryData, setOriginalCategoryData] = useState<FormData | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    tags: [],
    image: undefined,
    order: 0,
    defaultOrder: 0,
    shuffleLock: false,
    searchCount: '0',
    subcategories: [],
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    fetchCategory();
  }, [categoryId]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      const category = await getCategoryById(categoryId);
      if (category) {
        const subcategories = await getSubcategories(categoryId);
        
        const subcategoriesData = subcategories.map(sub => ({
          id: sub.id,
          name: sub.name,
          order: sub.order,
          isNew: false,
        }));
        
        setOriginalSubcategories(subcategoriesData);
        
        const categoryData: FormData = {
          name: category.name,
          tags: normalizeTags(category.tags || []),
          image: category.image || category.iconImage,
          order: category.order,
          defaultOrder: category.defaultOrder ?? category.order,
          shuffleLock: category.shuffleLock || false,
          searchCount: category.searchCount,
          subcategories: subcategoriesData,
        };
        
        setOriginalCategoryData(categoryData);
        setFormData(categoryData);
      } else {
        setError('Category not found');
      }
    } catch (err) {
      console.error('Error fetching category:', err);
      setError('Failed to load category');
    } finally {
      setLoading(false);
    }
  };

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
      subcategories: [
        ...prev.subcategories,
        { name: '', order: prev.subcategories.length, isNew: true },
      ],
    }));
  };

  const removeSubcategory = (index: number) => {
    setFormData((prev) => {
      const subcategory = prev.subcategories[index];
      
      if (subcategory.isNew) {
        return {
          ...prev,
          subcategories: prev.subcategories.filter((_, i) => i !== index),
        };
      }
      
      const newSubcategories = [...prev.subcategories];
      newSubcategories[index] = { ...subcategory, isDeleted: true };
      return { ...prev, subcategories: newSubcategories };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (!formData.name?.trim()) {
        throw new Error('Category name is required');
      }

      if (!formData.image) {
        throw new Error('Image is required');
      }

      const activeSubcategories = formData.subcategories.filter(sub => !sub.isDeleted);
      if (activeSubcategories.length === 0) {
        throw new Error('At least one subcategory is required');
      }

      const hasEmptySubcategory = activeSubcategories.some(sub => !sub.name.trim());
      if (hasEmptySubcategory) {
        throw new Error('All subcategories must have a name');
      }

      if (!user?.id) {
        throw new Error('User not authenticated');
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
      else if (typeof formData.image === 'string' && !formData.image.startsWith('__FILE_SELECTED__')) {
        finalImage = {
          isS3: false,
          key: '',
          url: formData.image
        };
      }

      if (!finalImage) {
        throw new Error('Image is required');
      }

      const categoryChanged = originalCategoryData && (
        originalCategoryData.name !== formData.name ||
        JSON.stringify(originalCategoryData.tags || []) !== JSON.stringify(formData.tags || []) ||
        JSON.stringify(originalCategoryData.image || null) !== JSON.stringify(finalImage || null) ||
        originalCategoryData.order !== formData.order ||
        originalCategoryData.defaultOrder !== formData.defaultOrder ||
        originalCategoryData.shuffleLock !== formData.shuffleLock ||
        originalCategoryData.searchCount !== formData.searchCount
      );

      if (categoryChanged) {
        const updateData: UpdateCategoryInput = {
          name: formData.name,
          tags: normalizeTags(formData.tags),
          image: finalImage,
          iconImage: finalImage.url,
          order: formData.order,
          defaultOrder: formData.defaultOrder,
          shuffleLock: formData.shuffleLock,
          searchCount: formData.searchCount,
          updatedBy: user.id,
        };
        await updateCategory(categoryId, updateData);

        // Cleanup old S3 image if replaced
        const initialUrl = typeof originalCategoryData.image === 'string' 
          ? originalCategoryData.image 
          : originalCategoryData.image?.url;
          
        const isInitialS3 = (typeof originalCategoryData.image === 'object' && originalCategoryData.image?.isS3) || 
                            (initialUrl?.includes('amazonaws.com')) || 
                            (initialUrl?.includes('cloudfront.net'));

        if (initialUrl && finalImage.url !== initialUrl && isInitialS3) {
          try {
            await fetch(`/api/upload?url=${encodeURIComponent(initialUrl)}`, {
              method: 'DELETE',
            });
          } catch (s3Error) {
            console.error('Error deleting old image from S3:', s3Error);
          }
        }
      }

      const subcategoryPromises = formData.subcategories
        .map(async (sub) => {
          if (sub.isDeleted && sub.id) {
            return softDeleteSubcategory(categoryId, sub.id, user.id);
          }
          else if (sub.isNew) {
            return createSubcategory(categoryId, {
              name: sub.name,
              order: sub.order,
              searchCount: 0,
              createdBy: user.id,
            });
          }
          else if (sub.id) {
            const originalSub = originalSubcategories.find(s => s.id === sub.id);
            
            if (originalSub && (originalSub.name !== sub.name || originalSub.order !== sub.order)) {
              return updateSubcategory(categoryId, sub.id, {
                name: sub.name,
                order: sub.order,
                updatedBy: user.id,
              });
            }
          }
          return Promise.resolve();
        })
        .filter(promise => promise !== undefined);

      await Promise.all(subcategoryPromises);

      router.back();
    } catch (err: any) {
      console.error('Error updating category:', err);
      setError(err.message || 'Failed to update category');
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

