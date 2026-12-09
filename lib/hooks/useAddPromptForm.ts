import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CreatePromptInput } from '@/lib/types/prompt.types';
import { ModelConfig } from '@/lib/types/app-settings.types';
import { Category, Subcategory } from '@/lib/types/category.types';
import { createPrompt } from '@/lib/services/prompt.service';
import { getAllCategories } from '@/lib/services/category.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { normalizeTags, processTagsInput } from '@/lib/utils/tags';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { ImageMap } from '@/lib/types/common.types';
import { CustomField } from '@/lib/types/featured-prompt.types';

// Utility function to convert base64 to File object
function base64ToFile(base64String: string, filename: string): File {
  const arr = base64String.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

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

interface UseAddPromptFormReturn {
  loading: boolean;
  loadingCategories: boolean;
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
  handleTryPrompt: () => Promise<void>;
  handleCustomFieldChange: (name: string, value: string) => void;
}

export function useAddPromptForm(): UseAddPromptFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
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
    const savedData = sessionStorage.getItem('tryPromptFormData');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setFormData((prev) => ({
          ...prev,
          title: data.title || prev.title,
          prompt: data.prompt || prev.prompt,
          image: data.image || data.imageUrl || prev.image,
          categoryId: data.categoryId || prev.categoryId,
          subCategoryId: data.subCategoryId || prev.subCategoryId,
          tags: normalizeTags(data.tags || prev.tags),
          imageRequirement: data.imageRequirement ?? prev.imageRequirement,
          isTrending: data.isTrending ?? prev.isTrending,
          shuffleLock: data.shuffleLock ?? prev.shuffleLock,
          preferredModel: data.preferredModel || prev.preferredModel,
          customFields: data.customFields || prev.customFields,
          useMetadata: data.useMetadata ?? prev.useMetadata,
          metadata: data.metadata || prev.metadata,
        }));

        // Restore the file if it's base64 and we have a filename
        if (data.imageUrl && data.imageUrl.startsWith('data:') && data.imageFilename) {
          // Use setTimeout to ensure ImageUpload component is mounted
          setTimeout(() => {
            try {
              if (imageUploadRef.current) {
                const file = base64ToFile(data.imageUrl, data.imageFilename);
                imageUploadRef.current.setFile(file, data.imageUrl);
                // Update formData.image to keep __FILE_SELECTED__ marker for S3 upload detection
                setFormData(prev => ({ ...prev, image: `__FILE_SELECTED__${data.imageFilename}` }));
              } else {
                console.error('ImageUpload ref is not available yet');
              }
            } catch (error) {
              console.error('Error restoring file:', error);
            }
          }, 500); // Increased timeout to 500ms
        }

      } catch (error) {
        console.error('Error loading saved form data:', error);
      }
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, []);

  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (formData.categoryId) {
      const category = categories.find((c) => c.id === formData.categoryId);
      const newSubcategories = category?.subcategories || [];
      
      // Only update formData when category actually changes (not during initial load/restoration)
      if (!isInitialLoad.current) {
        setSubcategories(newSubcategories);
        setFormData((prev) => ({ ...prev, subCategoryId: '' }));
      } else {
        // During initial load, only set subcategories if they've changed
        setSubcategories(newSubcategories);
      }
    } else {
      setSubcategories([]);
      if (!isInitialLoad.current) {
        setFormData((prev) => ({ ...prev, subCategoryId: '' }));
      }
    }
    
    // Mark initial load as complete after first execution
    isInitialLoad.current = false;
  }, [formData.categoryId, categories]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const data = await getAllCategories(false, true); // includeDeleted=false, includeInactive=true
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
      showToast('Failed to load categories', 'error');
    } finally {
      setLoadingCategories(false);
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
    setLoading(true);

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

      const promptData: CreatePromptInput = {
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
        createdBy: userId,
      };

      await createPrompt(promptData);
      
      showToast('Prompt created successfully', 'success');
      sessionStorage.removeItem('tryPromptFormData');
      router.back();
    } catch (err: any) {
      console.error('Error creating prompt:', err);
      showToast(err.message || 'Failed to create prompt', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    sessionStorage.removeItem('tryPromptFormData');
    router.back();
  };

  const handleTryPrompt = async () => {
    sessionStorage.setItem('tryPromptFormData', JSON.stringify({
      source: 'prompt',
      ...formData,
      imageFilename: imageUploadRef.current?.getFile()?.name,
      imageUrl: imageUploadRef.current?.getFile() ? await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(imageUploadRef.current!.getFile()!);
      }) : undefined,
      customFields: formData.customFields,
      useMetadata: formData.useMetadata,
      metadata: formData.metadata,
    }));
    router.push('/prompts/try-prompt');
  };

  return {
    loading,
    loadingCategories,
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
    handleTryPrompt,
    handleCustomFieldChange,
  };
}
