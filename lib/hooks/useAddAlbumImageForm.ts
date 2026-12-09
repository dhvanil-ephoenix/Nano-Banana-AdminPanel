import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { addAlbumImage } from '@/lib/services/album.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { processTagsInput } from '@/lib/utils/tags';
import { ImageMap } from '@/lib/types/common.types';

interface FormData {
    name: string;
    description: string;
    tags: string[];
    image: ImageMap | string | undefined;
}

interface UseAddAlbumImageFormReturn {
    loading: boolean;
    error: string | null;
    formData: FormData;
    imageUploadRef: React.RefObject<ImageUploadRef | null>;
    tagInput: string;
    setTagInput: (value: string) => void;
    handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    handleAddTag: () => void;
    handleRemoveTag: (tag: string) => void;
    handleTagInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    handleSubmit: (e: React.FormEvent) => Promise<void>;
    handleCancel: () => void;
    setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}

export function useAddAlbumImageForm(): UseAddAlbumImageFormReturn {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const imageUploadRef = useRef<ImageUploadRef>(null);

    const [formData, setFormData] = useState<FormData>({
        name: '',
        description: '',
        tags: [],
        image: undefined,
    });

    const [tagInput, setTagInput] = useState('');

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user?.id) {
            showToast('User not authenticated', 'error');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            if (!formData.name.trim()) {
                throw new Error('Name is required');
            }

            // Handle file upload if needed
            let finalImage: ImageMap | undefined;
            let fileSize = 0;
            
            // If a new file is selected, upload it and get the ImageMap
            if (imageUploadRef.current?.getFile()) {
                const selectedFile = imageUploadRef.current.getFile();
                if (selectedFile) {
                    fileSize = selectedFile.size;
                }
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
                throw new Error('Please select an image');
            }

            await addAlbumImage({
                image: finalImage,
                url: finalImage.url,
                name: formData.name,
                description: formData.description,
                tags: formData.tags,
                size: fileSize,
                uploadedBy: user.id,
            });

            showToast('Image added to album!', 'success');
            router.back();
        } catch (err: any) {
            console.error('Error adding image:', err);
            setError(err.message || 'Failed to add image');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        router.back();
    };

    return {
        loading,
        error,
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
        setFormData,
    };
}
