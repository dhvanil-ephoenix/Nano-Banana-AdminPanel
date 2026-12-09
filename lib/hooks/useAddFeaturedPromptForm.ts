import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CreateFeaturedPromptInput, CustomField } from '@/lib/types/featured-prompt.types';
import { ModelConfig } from '@/lib/types/app-settings.types';
import { createFeaturedPrompt } from '@/lib/services/featured-prompt.service';
import { getCategoryById } from '@/lib/services/category.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { normalizeTags, processTagsInput } from '@/lib/utils/tags';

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
  prompt: string;
  image: string; // Base64 string from client before upload
  enableComparison: boolean;
  image2: string; // Base64 string for second image
  imageRequirement: number;
  tags: string[];
  isActive: boolean;
  order: number;
  likesCount: number;
  savesCount: number;
  searchCount: number;
  preferredModel: ModelConfig | null;
  customFields: CustomField[];
  useMetadata: boolean;
  metadata: string;
  isCategory: boolean;
  categoryId: string;
}

interface UseAddFeaturedPromptFormReturn {
  saving: boolean;
  error: string | null;
  formData: FormData;
  imageUploadRef: React.RefObject<ImageUploadRef | null>;
  image2UploadRef: React.RefObject<ImageUploadRef | null>;
  tagInput: string;
  setTagInput: (value: string) => void;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleAddTag: () => void;
  handleRemoveTag: (tag: string) => void;
  handleTagInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
  handleTryPrompt: () => Promise<void>;
  clearDraft: () => void;
  handleCustomFieldChange: (name: string, value: string) => void;
}

export function useAddFeaturedPromptForm(): UseAddFeaturedPromptFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const image2UploadRef = useRef<ImageUploadRef>(null);
  const submittingRef = useRef(false);

  // Initialize form data from session storage or defaults
  const getInitialFormData = (): FormData => {
    const defaultData: FormData = {
      title: '',
      prompt: '',
      image: '',
      enableComparison: false,
      image2: '',
      imageRequirement: 0,
      tags: [],
      isActive: true,
      order: 0,
      likesCount: 0,
      savesCount: 0,
      searchCount: 0,
      preferredModel: null,
      customFields: [],
      useMetadata: false,
      metadata: '',
      isCategory: false,
      categoryId: '',
    };

    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('addFeaturedPromptDraft');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return { ...defaultData, ...parsed };
        } catch (e) {
          console.error('Error parsing saved draft:', e);
        }
      }
    }
    return defaultData;
  };

  const [formData, setFormData] = useState<FormData>(getInitialFormData);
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
          enableComparison: data.enableComparison ?? prev.enableComparison,
          image2: data.image2 || data.image2Url || prev.image2,
          tags: normalizeTags(data.tags || prev.tags),
          imageRequirement: data.imageRequirement ?? prev.imageRequirement,

          preferredModel: data.preferredModel || prev.preferredModel,
          customFields: data.customFields || prev.customFields,
          useMetadata: data.useMetadata ?? prev.useMetadata,
          metadata: data.metadata || prev.metadata,
          isCategory: data.isCategory ?? prev.isCategory,
          categoryId: data.categoryId || prev.categoryId,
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

              if (data.image2Url && data.image2Url.startsWith('data:') && data.image2Filename && image2UploadRef.current) {
                const file2 = base64ToFile(data.image2Url, data.image2Filename);
                image2UploadRef.current.setFile(file2, data.image2Url);
                setFormData(prev => ({ ...prev, image2: `__FILE_SELECTED__${data.image2Filename}` }));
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

  // Save to session storage whenever form data changes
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

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('addFeaturedPromptDraft', JSON.stringify(next));
      }
      return next;
    });
  };

  const clearDraft = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('addFeaturedPromptDraft');
    }
    setFormData({
      title: '',
      prompt: '',
      image: '',
      enableComparison: false,
      image2: '',
      imageRequirement: 0,
      tags: [],
      isActive: true,
      order: 0,
      likesCount: 0,
      savesCount: 0,
      searchCount: 0,
      preferredModel: null,
      customFields: [],
      useMetadata: false,
      metadata: '',
      isCategory: false,
      categoryId: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      updateFormData({ [name]: checked });
    } else if (name === 'order' || name === 'likesCount' || name === 'searchCount' || name === 'imageRequirement') {
      updateFormData({ [name]: parseInt(value) || 0 });
    } else {
      updateFormData({ [name]: value });
    }
  };

  const handleAddTag = () => {
    const newTags = processTagsInput(tagInput, formData.tags);
    if (newTags.length > 0) {
      setFormData(prev => ({ ...prev, tags: [...(prev.tags || []), ...newTags] }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags?.filter(t => t !== tagToRemove) || [] }));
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
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSaving(true);
    setError(null);

    try {
      if (!formData.isCategory) {
        if (!formData.title.trim()) {
          throw new Error('Title is required');
        }
        if (!formData.prompt.trim()) {
          throw new Error('Prompt text is required');
        }
      }
      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      // Handle image upload using the ref
      let imageMap;
      if (!formData.isCategory) {
        imageMap = await imageUploadRef.current?.uploadFile();
        if (!imageMap) {
          throw new Error('Image is required');
        }
      } else {
        // Fallback or skip image processing for category logic
        imageMap = { key: '', url: '', isS3: false };
      }

      let imageMap2;
      if (formData.enableComparison) {
        if (!image2UploadRef.current?.getFile() && !formData.image2) {
          throw new Error('Second image is required for comparison mode');
        }
        const key2 = imageMap.key ? imageMap.key.replace(/\.([^.]+)$/, '_2.$1') : undefined;
        imageMap2 = await image2UploadRef.current?.uploadFile(key2);
        if (!imageMap2) {
          throw new Error('Failed to upload second image');
        }
      }

      let parsedMetadata: Record<string, any> | undefined;
      if (formData.useMetadata && formData.metadata.trim()) {
        try {
          parsedMetadata = JSON.parse(formData.metadata);
        } catch (e) {
          throw new Error('Invalid JSON format in Metadata');
        }
      }

      let categoryTitle = formData.title;
      if (formData.isCategory && formData.categoryId && !formData.title.trim()) {
        const category = await getCategoryById(formData.categoryId);
        if (category && category.name) {
          categoryTitle = category.name || 'Category Link';
        }
      }

      const promptData: CreateFeaturedPromptInput = {
        title: formData.isCategory ? categoryTitle : formData.title,
        prompt: formData.isCategory ? '' : formData.prompt,
        image: imageMap,
        enableComparison: formData.isCategory ? false : formData.enableComparison,
        image2: imageMap2,
        url: formData.isCategory ? '' : formData.prompt.substring(0, 100),
        order: formData.order,
        imageRequirement: formData.isCategory ? 0 : formData.imageRequirement,
        tags: formData.isCategory ? [] : formData.tags,
        likesCount: formData.likesCount,
        savesCount: formData.savesCount,
        searchCount: formData.searchCount,
        preferredModel: formData.preferredModel || undefined,
        customFields: formData.isCategory ? [] : formData.customFields,
        useMetadata: formData.isCategory ? false : formData.useMetadata,
        metadata: formData.isCategory ? undefined : parsedMetadata,
        isCategory: formData.isCategory,
        categoryId: formData.isCategory ? formData.categoryId : undefined,
        createdBy: user.id,
      };

      await createFeaturedPrompt(promptData);

      // Clear draft on successful submission
      clearDraft();
      sessionStorage.removeItem('tryPromptFormData');

      router.push('/featured-prompts');
    } catch (err: any) {
      console.error('Error creating featured prompt:', err);
      setError(err.message || 'Failed to create featured prompt');
      submittingRef.current = false;
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    sessionStorage.removeItem('tryPromptFormData');
    router.back();
  };

  const handleTryPrompt = async () => {
    try {
      if (!formData.prompt.trim()) {
        showToast('Please enter a prompt text', 'error');
        return;
      }

      if (!user?.id) {
        showToast('User not authenticated', 'error');
        return;
      }

      // Get the image URL or base64 preview
      let imageUrl = formData.image;
      let imageFilename = '';

      // If image is uploaded but not yet saved to S3, get the base64 preview
      if (formData.image.startsWith('__FILE_SELECTED__') && imageUploadRef.current) {
        const preview = imageUploadRef.current.getPreview();
        if (preview) {
          imageUrl = preview; // Use base64 preview instead of __FILE_SELECTED__
          imageFilename = formData.image.replace('__FILE_SELECTED__', ''); // Extract filename
        } else {
          console.warn('No preview available for uploaded file');
        }
      }

      let image2Url = formData.image2;
      let image2Filename = '';
      if (formData.enableComparison && formData.image2.startsWith('__FILE_SELECTED__') && image2UploadRef.current) {
        const preview2 = image2UploadRef.current.getPreview();
        if (preview2) {
          image2Url = preview2;
          image2Filename = formData.image2.replace('__FILE_SELECTED__', '');
        }
      }

      sessionStorage.setItem('tryPromptFormData', JSON.stringify({
        source: 'featured-prompt',
        prompt: formData.prompt,
        imageUrl: imageUrl,  // This will be base64 if file is uploaded, or URL if direct URL
        imageFilename: imageFilename,  // Filename for recreating File object
        enableComparison: formData.enableComparison,
        image2Url: image2Url,
        image2Filename: image2Filename,
        title: formData.title,
        tags: formData.tags,
        isActive: formData.isActive,
        imageRequirement: formData.imageRequirement,

        preferredModel: formData.preferredModel,
        customFields: formData.customFields,
        useMetadata: formData.useMetadata,
        metadata: formData.metadata,
      }));

      router.push('/prompts/try-prompt');
    } catch (err: any) {
      console.error('Error preparing try prompt:', err);
      showToast(err.message || 'Failed to prepare try prompt', 'error');
    }
  };

  return {
    saving,
    error,
    formData,
    imageUploadRef,
    image2UploadRef,
    tagInput,
    setTagInput,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    handleSubmit,
    handleCancel,
    handleTryPrompt,
    clearDraft,
    handleCustomFieldChange,
  };
}
