import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import { getFeaturedPromptById, getFeaturedPromptSavedByUsers } from '@/lib/services/featured-prompt.service';
import { getUserById } from '@/lib/services/user.service';

interface UseFeaturedPromptSavedByReturn {
  loading: boolean;
  error: string | null;
  prompt: FeaturedPrompt | null;
  savedByUsers: Array<{ user: User; savedAt: Timestamp }>;
  loadingSaves: boolean;
  handleBack: () => void;
}

/**
 * Custom hook to fetch featured prompt and users who saved it
 */
export function useFeaturedPromptSavedBy(promptId: string): UseFeaturedPromptSavedByReturn {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<FeaturedPrompt | null>(null);
  const [savedByUsers, setSavedByUsers] = useState<Array<{ user: User; savedAt: Timestamp }>>([]);
  const [loadingSaves, setLoadingSaves] = useState(false);

  useEffect(() => {
    fetchData();
  }, [promptId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const promptData = await getFeaturedPromptById(promptId);

      if (promptData) {
        setPrompt(promptData);
        fetchSavedByUsers(promptId);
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

  const fetchSavedByUsers = async (promptId: string) => {
    try {
      setLoadingSaves(true);
      const saves = await getFeaturedPromptSavedByUsers(promptId);
      
      const savesData = await Promise.all(
        saves.map(async (save) => {
          const user = await getUserById(save.userId, true);
          if (user) {
            return {
              user,
              savedAt: save.savedAt,
            };
          }
          return null;
        })
      );
      
      setSavedByUsers(savesData.filter((item): item is { user: User; savedAt: Timestamp } => item !== null));
    } catch (err) {
      console.error('Error fetching saves:', err);
      setSavedByUsers([]);
    } finally {
      setLoadingSaves(false);
    }
  };

  const handleBack = () => {
    router.push(`/featured-prompts/view/${promptId}`);
  };

  return {
    loading,
    error,
    prompt,
    savedByUsers,
    loadingSaves,
    handleBack,
  };
}
