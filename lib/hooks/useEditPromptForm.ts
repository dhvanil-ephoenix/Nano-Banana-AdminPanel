import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { UpdatePromptInput } from '@/lib/types/prompt.types';
import { ModelConfig } from '@/lib/types/app-settings.types';
import { Category, Subcategory } from '@/lib/types/category.types';
import { getPromptById, updatePrompt } from '@/lib/services/prompt.service';
import { getAllCategories } from '@/lib/services/category.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { normalizeTags, processTagsInput } from '@/lib/utils/tags';
import { ImageMap } from '@/lib/types/common.types';
import { getImageUrl } from '@/lib/utils/image.utils';
import { CustomField } from '@/lib/types/featured-prompt.types';

interface FormData {
  title: string;
  categoryId: string;
  subCategoryId: string;
  prompt: string;
  image: ImageMap | string | undefined;
  imageRequirement: number;
  tags: string[];
  isTrending: boolean;
  likesCount: number;
  savesCount: number;
  searchCount: number;
  preferredModel: ModelConfig | null;
  shuffleLock: boolean;
  customFields: CustomField[];
  useMetadata: boolean;
  metadata: string;
}

interface UseEditPromptFormReturn {
  loading: boolean;
  saving: boolean;
  error: string | null;
  categories: Category[];
  subcategories: Subcategory[];
  formData: FormData;
  imageUploadRef: React.RefObject<ImageUploadRef | null>;
  tagInput: string;
  setTagInput: (value: string) => void;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  handleAddTag: () => void;
  handleRemoveTag: (tag: string) => void;
  handleTagInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
  handleCustomFieldChange: (name: string, value: string) => void;
}

export function useEditPromptForm(promptId: string): UseEditPromptFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [initialImage, setInitialImage] = useState<ImageMap | string | null>(null);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    categoryId: '',
    subCategoryId: '',
    prompt: '',
    image: undefined,
    imageRequirement: 0,
    tags: [],
    isTrending: false,
    likesCount: 0,
    savesCount: 0,
    searchCount: 0,
    preferredModel: null,
    shuffleLock: false,
    customFields: [],
    useMetadata: false,
    metadata: '',
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    fetchData();
  }, [promptId]);

  useEffect(() => {
    if (formData.categoryId) {
      const category = categories.find((c) => c.id === formData.categoryId);
      setSubcategories(category?.subcategories || []);
    } else {
      setSubcategories([]);
    }
  }, [formData.categoryId, categories]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prompt, categoriesData] = await Promise.all([
        getPromptById(promptId),
        getAllCategories(false, true), // includeDeleted=false, includeInactive=true
      ]);

      setCategories(categoriesData);

      if (prompt) {
        setFormData({
          title: prompt.title || '',
          categoryId: prompt.categoryId,
          subCategoryId: prompt.subCategoryId,
          prompt: prompt.prompt,
          image: prompt.image || prompt.url || undefined,
          imageRequirement: prompt.imageRequirement ?? 0,
          tags: normalizeTags(prompt.tags || []),
          isTrending: prompt.isTrending,
          likesCount: prompt.likesCount,
          savesCount: prompt.savesCount,
          searchCount: prompt.searchCount,
          preferredModel: prompt.preferredModel || null,
          shuffleLock: prompt.shuffleLock ?? false,
          customFields: prompt.customFields || [],
          useMetadata: prompt.useMetadata ?? false,
          metadata: prompt.metadata ? (typeof prompt.metadata === 'string' ? prompt.metadata : JSON.stringify(prompt.metadata, null, 2)) : '',
        });
        setInitialImage(prompt.image || prompt.url || null);
      } else {
        setError('Prompt not found');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load prompt');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (newData: Partial<FormData> | ((prev: FormData) => FormData)) => {
    setFormData((prev) => {
      let next = typeof newData === 'function' ? newData(prev) : { ...prev, ...newData };

      // Auto-extract custom fields from prompt if prompt was updated
      if ('prompt' in newData && typeof newData.prompt === 'string') {
        const promptText = newData.prompt;
        const regex = /\{\{([^}]+)\}\}/g;
        let match;
        const detectedVars = new Set<string>();
        while ((match = regex.exec(promptText)) !== null) {
          detectedVars.add(match[1].trim());
        }

        const newCustomFields: CustomField[] = [];
        detectedVars.forEach((varName) => {
          const existing = prev.customFields.find((f) => f.name === varName);
          newCustomFields.push({
            name: varName,
            defaultValue: existing ? existing.defaultValue : '',
          });
        });
        next = { ...next, customFields: newCustomFields };
      }

      return next;
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      updateFormData({ [name]: checked });
    } else if (name === 'likesCount' || name === 'searchCount' || name === 'imageRequirement') {
      updateFormData({ [name]: parseInt(value) || 0 });
    } else {
      updateFormData({ [name]: value });
    }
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

  const handleCustomFieldChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.map((field) =>
        field.name === name ? { ...field, defaultValue: value } : field
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (!formData.title.trim()) {
        throw new Error('Title is required');
      }
      if (!formData.prompt.trim()) {
        throw new Error('Prompt text is required');
      }
      if (!formData.categoryId) {
        throw new Error('Category is required');
      }
      if (!formData.subCategoryId) {
        throw new Error('Subcategory is required');
      }
      if (!formData.image) {
        throw new Error('Image is required');
      }

      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      const userId = user.id;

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

      let parsedMetadata: Record<string, any> | undefined;
      if (formData.useMetadata && formData.metadata.trim()) {
        try {
          parsedMetadata = JSON.parse(formData.metadata);
        } catch (e) {
          throw new Error('Invalid JSON format in Metadata');
        }
      }

      const promptData: UpdatePromptInput = {
        title: formData.title,
        categoryId: formData.categoryId,
        subCategoryId: formData.subCategoryId,
        prompt: formData.prompt,
        image: finalImage,
        url: finalImage.url,
        imageRequirement: formData.imageRequirement,
        tags: formData.tags.length > 0 ? normalizeTags(formData.tags) : undefined,
        isTrending: formData.isTrending,
        shuffleLock: formData.shuffleLock,
        customFields: formData.customFields.length > 0 ? formData.customFields : undefined,
        useMetadata: formData.useMetadata,
        metadata: formData.useMetadata ? parsedMetadata : null,
        updatedBy: userId,
      };

      await updatePrompt(promptId, promptData);

      const initialUrl = typeof initialImage === 'object' ? initialImage?.url : initialImage;
      const isInitialS3 = (typeof initialImage === 'object' && initialImage?.isS3) || 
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

      router.back();
    } catch (err: any) {
      console.error('Error updating prompt:', err);
      setError(err.message || 'Failed to update prompt');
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
    categories,
    subcategories,
    formData,
    imageUploadRef,
    tagInput,
    setTagInput,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    handleSubmit,
    handleCancel,
    handleCustomFieldChange,
  };
}

