import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { UpdateFeaturedPromptInput, CustomField } from '@/lib/types/featured-prompt.types';
import { ModelConfig } from '@/lib/types/app-settings.types';
import { getFeaturedPromptById, updateFeaturedPrompt } from '@/lib/services/featured-prompt.service';
import { getCategoryById } from '@/lib/services/category.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { normalizeTags, processTagsInput } from '@/lib/utils/tags';
import { ImageMap } from '@/lib/types/common.types';

interface FormData {
  title: string;
  prompt: string;
  image: ImageMap | string | undefined;
  enableComparison: boolean;
  image2: ImageMap | string | undefined;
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

interface UseEditFeaturedPromptFormReturn {
  loading: boolean;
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
  handleCustomFieldChange: (name: string, value: string) => void;
}

export function useEditFeaturedPromptForm(promptId: string): UseEditFeaturedPromptFormReturn {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialImage, setInitialImage] = useState<ImageMap | string | null>(null);
  const imageUploadRef = useRef<ImageUploadRef>(null);
  const image2UploadRef = useRef<ImageUploadRef>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    prompt: '',
    image: undefined,
    enableComparison: false,
    image2: undefined,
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
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    fetchData();
  }, [promptId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const prompt = await getFeaturedPromptById(promptId);

      if (prompt) {
        setFormData({
          title: prompt.title || '',
          prompt: prompt.prompt,
          image: prompt.image || prompt.url || undefined,
          enableComparison: prompt.enableComparison || false,
          image2: prompt.image2 || undefined,
          imageRequirement: prompt.imageRequirement ?? 0,
          tags: normalizeTags(prompt.tags || []),
          isActive: prompt.isActive ?? true,
          order: prompt.order ?? 0,
          likesCount: prompt.likesCount,
          savesCount: prompt.savesCount,
          searchCount: prompt.searchCount,
          preferredModel: prompt.preferredModel || null,
          customFields: prompt.customFields || [],
          useMetadata: prompt.useMetadata || false,
          metadata: prompt.metadata ? JSON.stringify(prompt.metadata, null, 2) : '',
          isCategory: prompt.isCategory || false,
          categoryId: prompt.categoryId || '',
        });
        setInitialImage(prompt.image || prompt.url || null);
      } else {
        setError('Featured prompt not found');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load featured prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else if (name === 'order' || name === 'likesCount' || name === 'searchCount' || name === 'imageRequirement') {
      setFormData((prev) => ({
        ...prev,
        [name]: parseInt(value) || 0,
      }));
    } else {
      setFormData((prev) => {
        let next = { ...prev, [name]: value };

        // Auto-extract custom fields from prompt if prompt was updated
        if (name === 'prompt') {
          const promptText = value;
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
      if (!formData.isCategory) {
        if (!formData.title.trim()) {
          throw new Error('Title is required');
        }
        if (!formData.prompt.trim()) {
          throw new Error('Prompt text is required');
        }
        if (!formData.image && !imageUploadRef.current?.getFile()) {
          throw new Error('Image is required');
        }
      }

      if (!user?.id) {
        throw new Error('User not authenticated');
      }

      const userId = user.id;

      let finalImage: ImageMap | undefined;

      if (!formData.isCategory) {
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
      } else {
         finalImage = { isS3: false, key: '', url: '' };
      }

      let finalImage2: ImageMap | undefined;
      if (formData.enableComparison) {
        if (image2UploadRef.current?.getFile()) {
          const key2 = finalImage.key ? finalImage.key.replace(/\.([^.]+)$/, '_2.$1') : undefined;
          finalImage2 = await image2UploadRef.current.uploadFile(key2);
        } else if (formData.image2 && typeof formData.image2 !== 'string') {
          finalImage2 = formData.image2;
        } else if (typeof formData.image2 === 'string' && !formData.image2.startsWith('__FILE_SELECTED__')) {
          finalImage2 = {
            isS3: false,
            key: '',
            url: formData.image2
          };
        }
        
        if (!finalImage2) {
          throw new Error('Second image is required for comparison mode');
        }
      }

      let parsedMetadata: Record<string, any> | undefined;
      if (formData.metadata.trim()) {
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

      const promptData: UpdateFeaturedPromptInput = {
        title: formData.isCategory ? categoryTitle : formData.title,
        prompt: formData.isCategory ? '' : formData.prompt,
        image: finalImage,
        enableComparison: formData.isCategory ? false : formData.enableComparison,
        image2: finalImage2,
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
        updatedBy: userId,
      };

      await updateFeaturedPrompt(promptId, promptData);

      // S3 old image cleanup is handled inside the update API route automatically

      router.back();
    } catch (err: any) {
      console.error('Error updating featured prompt:', err);
      setError(err.message || 'Failed to update featured prompt');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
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
      let imageUrl = typeof formData.image === 'string' ? formData.image : (formData.image?.url || '');
      let imageFilename = '';

      // If image is uploaded but not yet saved to S3, get the base64 preview
      if (typeof formData.image === 'string' && formData.image.startsWith('__FILE_SELECTED__') && imageUploadRef.current) {
        const preview = imageUploadRef.current.getPreview();
        if (preview) {
          imageUrl = preview; // Use base64 preview instead of __FILE_SELECTED__
          imageFilename = formData.image.replace('__FILE_SELECTED__', ''); // Extract filename
        } else {
          console.warn('No preview available for uploaded file');
        }
      }

      let image2Url = typeof formData.image2 === 'string' ? formData.image2 : (formData.image2?.url || '');
      let image2Filename = '';
      if (formData.enableComparison && typeof formData.image2 === 'string' && formData.image2.startsWith('__FILE_SELECTED__') && image2UploadRef.current) {
        const preview2 = image2UploadRef.current.getPreview();
        if (preview2) {
          image2Url = preview2;
          image2Filename = formData.image2.replace('__FILE_SELECTED__', '');
        }
      }

      sessionStorage.setItem('tryPromptFormData', JSON.stringify({
        id: promptId,
        source: 'featured-prompt',
        prompt: formData.prompt,
        imageUrl: imageUrl,  // This will be base64 if file is uploaded, or URL if direct URL
        image: typeof formData.image !== 'string' ? formData.image : undefined,
        imageFilename: imageFilename,  // Filename for recreating File object
        enableComparison: formData.enableComparison,
        image2Url: image2Url,
        image2: typeof formData.image2 !== 'string' ? formData.image2 : undefined,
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
    loading,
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
    handleCustomFieldChange,
  };
}
