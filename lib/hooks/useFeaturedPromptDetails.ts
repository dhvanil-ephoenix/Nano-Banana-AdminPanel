import { useState, useEffect } from 'react';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { getFeaturedPromptById } from '@/lib/services/featured-prompt.service';
import { getUserInfo } from '@/lib/services/user.service';
import { Category } from '@/lib/types/category.types';
import { getCategoryById } from '@/lib/services/category.service';

interface UseFeaturedPromptDetailsReturn {
  loading: boolean;
  error: string | null;
  prompt: FeaturedPrompt | null;
  category: Category | null;
  creatorName: string;
  creatorPhoto: string;
  updaterName: string;
  updaterPhoto: string;
  handleLikedBy: () => void;
  handleSavedBy: () => void;
}

/**
 * Custom hook to fetch featured prompt details
 */
export function useFeaturedPromptDetails(promptId: string, router: any): UseFeaturedPromptDetailsReturn {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<FeaturedPrompt | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [creatorName, setCreatorName] = useState<string>('Loading...');
  const [creatorPhoto, setCreatorPhoto] = useState<string>('');
  const [updaterName, setUpdaterName] = useState<string>('Loading...');
  const [updaterPhoto, setUpdaterPhoto] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, [promptId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const promptData = await getFeaturedPromptById(promptId);

      if (promptData) {
        setPrompt(promptData);
        
        // Fetch creator information
        if (promptData.createdBy) {
          const creatorInfo = await getUserInfo(promptData.createdBy);
          if (creatorInfo) {
            setCreatorName(creatorInfo.name || 'Unknown Admin');
            setCreatorPhoto(creatorInfo.photoURL);
          } else {
            setCreatorName('Unknown Admin');
          }
        } else {
          setCreatorName('Unknown');
        }
        
        // Fetch updater information
        if (promptData.updatedBy) {
          const updaterInfo = await getUserInfo(promptData.updatedBy);
          if (updaterInfo) {
            setUpdaterName(updaterInfo.name || 'Unknown Admin');
            setUpdaterPhoto(updaterInfo.photoURL);
          } else {
            setUpdaterName('Unknown Admin');
          }
        }
        
        // Fetch category information if this is a category link
        if (promptData.isCategory && promptData.categoryId) {
          const categoryData = await getCategoryById(promptData.categoryId);
          if (categoryData) {
            setCategory(categoryData);
          }
        }
      } else {
        setError('Featured prompt not found');
      }
    } catch (err) {
      console.error('Error fetching featured prompt:', err);
      setError('Failed to load featured prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleLikedBy = () => {
    router.push(`/featured-prompts/view/${promptId}/liked-by`);
  };

  const handleSavedBy = () => {
    router.push(`/featured-prompts/view/${promptId}/saved-by`);
  };

  return {
    loading,
    error,
    prompt,
    category,
    creatorName,
    creatorPhoto,
    updaterName,
    updaterPhoto,
    handleLikedBy,
    handleSavedBy,
  };
}
