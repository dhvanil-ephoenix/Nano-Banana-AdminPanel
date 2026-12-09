'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlbumImage } from '@/lib/types/album.types';
import {
  getAlbumImages,
  addAlbumImage,
  deleteAlbumImage,
} from '@/lib/services/album.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';

interface UseAlbumReturn {
  images: AlbumImage[];
  loading: boolean;
  uploading: boolean;
  // Filter states
  searchQuery: string;
  selectedTag: string | null;
  allTags: string[];
  filteredAndSortedImages: AlbumImage[];
  hasActiveFilters: boolean;
  // Filter handlers
  setSearchQuery: (query: string) => void;
  setSelectedTag: (tag: string | null) => void;
  clearFilters: () => void;
  handleTagClick: (tag: string) => void;
  // CRUD
  addImage: (input: { file?: File, url?: string, name: string, description?: string, tags?: string[] }) => Promise<void>;
  removeImage: (imageId: string, imageUrl: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useAlbum(): UseAlbumReturn {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [images, setImages] = useState<AlbumImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Filter states - initialize from URL params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedTag, setSelectedTag] = useState<string | null>(searchParams.get('tag'));

  // Get all unique tags for filtration
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    images.forEach(img => {
      img.tags?.forEach(tag => tagsSet.add(tag));
    });
    return Array.from(tagsSet).sort();
  }, [images]);

  // Filtered images based on search and tag
  const filteredAndSortedImages = useMemo(() => {
    return images.filter(img => {
      const matchesSearch = !searchQuery ||
        img.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        img.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTag = !selectedTag || img.tags?.includes(selectedTag);

      return matchesSearch && matchesTag;
    });
  }, [images, searchQuery, selectedTag]);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchQuery !== '' || selectedTag !== null;
  }, [searchQuery, selectedTag]);

  // Update URL when filters change
  const updateUrlParams = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedTag) params.set('tag', selectedTag);
    
    const currentPath = window.location.pathname;
    const newUrl = params.toString() ? `${currentPath}?${params.toString()}` : currentPath;
    router.replace(newUrl, { scroll: false });
  }, [searchQuery, selectedTag, router]);

  // Update URL when filters change
  useEffect(() => {
    updateUrlParams();
  }, [searchQuery, selectedTag, updateUrlParams]);

  const fetchImages = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAlbumImages();
      setImages(data);
    } catch (error) {
      console.error('Error fetching album images:', error);
      showToast('Failed to load album images', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  /**
   * Upload a file to S3 via /api/upload then save metadata to Firestore
   */
  const addImage = async (input: { file?: File, url?: string, name: string, description?: string, tags?: string[] }): Promise<void> => {
    if (!user?.id) {
      showToast('User not authenticated', 'error');
      return;
    }

    try {
      setUploading(true);

      let finalUrl = input.url;

      // If a file is provided, upload it first
      if (input.file) {
        const formData = new FormData();
        formData.append('file', input.file);
        formData.append('folder', 'album');

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || 'Upload failed');
        }
        finalUrl = data.url;
      }

      if (!finalUrl) {
        throw new Error('No image URL or file provided');
      }

      // Save metadata to Firestore
      await addAlbumImage({
        url: finalUrl,
        name: input.name,
        size: input.file?.size || 0,
        uploadedBy: user.id,
        description: input.description,
        tags: input.tags,
      });

      showToast('Image added to album', 'success');
      await fetchImages();
    } catch (error: any) {
      console.error('Error adding image to album:', error);
      showToast(error.message || 'Failed to add image to album', 'error');
      throw error;
    } finally {
      setUploading(false);
    }
  };

  /**
   * Delete image from Firestore (S3 file remains for safety)
   */
  const removeImage = async (imageId: string, imageUrl: string): Promise<void> => {
    try {
      // 1. Delete from Firestore
      await deleteAlbumImage(imageId);

      // 2. Delete from S3 if it's an S3 or CloudFront URL
      const isS3Url = imageUrl.includes('amazonaws.com') || imageUrl.includes('cloudfront.net');
      if (isS3Url) {
        try {
          await fetch(`/api/upload?url=${encodeURIComponent(imageUrl)}`, {
            method: 'DELETE',
          });
        } catch (s3Error) {
          console.error('Error deleting from S3:', s3Error);
          // Don't throw here as Firestore deletion was successful
        }
      }

      showToast('Image removed from album', 'success');
      await fetchImages();
    } catch (error: any) {
      console.error('Error removing album image:', error);
      showToast(error.message || 'Failed to remove image', 'error');
      throw error;
    }
  };

  // Filter handlers
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTag(null);
  };

  const handleTagClick = (tag: string) => {
    setSelectedTag(tag === selectedTag ? null : tag);
  };

  return {
    images,
    loading,
    uploading,
    // Filter states
    searchQuery,
    selectedTag,
    allTags,
    filteredAndSortedImages,
    hasActiveFilters,
    // Filter handlers
    setSearchQuery,
    setSelectedTag,
    clearFilters,
    handleTagClick,
    // CRUD
    addImage,
    removeImage,
    refresh: fetchImages,
  };
}
