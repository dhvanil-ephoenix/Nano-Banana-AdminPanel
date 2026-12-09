import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getAlbumImageById, updateAlbumImage } from '@/lib/services/album.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { ImageUploadRef } from '@/components/shared/ImageUpload';
import { processTagsInput } from '@/lib/utils/tags';
import { ImageMap } from '@/lib/types/common.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface FormData {
    name: string;
    description: string;
    tags: string[];
    image: ImageMap | string | undefined;
}

interface UseEditAlbumImageFormReturn {
    loading: boolean;
    fetching: boolean;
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

export function useEditAlbumImageForm(imageId: string): UseEditAlbumImageFormReturn {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [initialImage, setInitialImage] = useState<ImageMap | string | null>(null);
    const imageUploadRef = useRef<ImageUploadRef>(null);

    const [formData, setFormData] = useState<FormData>({
        name: '',
        description: '',
        tags: [],
        image: undefined,
    });

    const [tagInput, setTagInput] = useState('');

    useEffect(() => {
        const fetchImage = async () => {
            try {
                setFetching(true);
                const image = await getAlbumImageById(imageId);
                if (image) {
                    setFormData({
                        name: image.name,
                        description: image.description || '',
                        tags: image.tags || [],
                        image: image.image || image.url,
                    });
                    setInitialImage(image.image || image.url || null);
                } else {
                    setError('Image not found');
                }
            } catch (err: any) {
                console.error('Error fetching image:', err);
                setError('Failed to load image details');
            } finally {
                setFetching(false);
            }
        };

        if (imageId) {
            fetchImage();
        }
    }, [imageId]);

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
                throw new Error('Please select an image');
            }

            await updateAlbumImage(imageId, {
                image: finalImage,
                url: finalImage.url,
                name: formData.name,
                description: formData.description,
                tags: formData.tags,
            });

            // Cleanup old S3 image if replaced
            const initialUrl = typeof initialImage === 'string' ? initialImage : initialImage?.url;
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

            showToast('Image updated successfully!', 'success');
            router.back();
        } catch (err: any) {
            console.error('Error updating image:', err);
            setError(err.message || 'Failed to update image');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        router.back();
    };

    return {
        loading,
        fetching,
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
