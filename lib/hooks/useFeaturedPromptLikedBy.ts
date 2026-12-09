import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import { getFeaturedPromptById, getFeaturedPromptLikedByUsers } from '@/lib/services/featured-prompt.service';
import { getUserById } from '@/lib/services/user.service';

interface UseFeaturedPromptLikedByReturn {
  loading: boolean;
  error: string | null;
  prompt: FeaturedPrompt | null;
  likedByUsers: Array<{ user: User; likedAt: Timestamp }>;
  loadingLikes: boolean;
  handleBack: () => void;
}

/**
 * Custom hook to fetch featured prompt and users who liked it
 */
export function useFeaturedPromptLikedBy(promptId: string): UseFeaturedPromptLikedByReturn {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<FeaturedPrompt | null>(null);
  const [likedByUsers, setLikedByUsers] = useState<Array<{ user: User; likedAt: Timestamp }>>([]);
  const [loadingLikes, setLoadingLikes] = useState(false);

  useEffect(() => {
    fetchData();
  }, [promptId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const promptData = await getFeaturedPromptById(promptId);

      if (promptData) {
        setPrompt(promptData);
        fetchLikedByUsers(promptId);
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

  const fetchLikedByUsers = async (promptId: string) => {
    try {
      setLoadingLikes(true);
      const likes = await getFeaturedPromptLikedByUsers(promptId);
      
      const likesData = await Promise.all(
        likes.map(async (like) => {
          const user = await getUserById(like.userId, true);
          if (user) {
            return {
              user,
              likedAt: like.likedAt,
            };
          }
          return null;
        })
      );
      
      setLikedByUsers(likesData.filter((item): item is { user: User; likedAt: Timestamp } => item !== null));
    } catch (err) {
      console.error('Error fetching likes:', err);
      setLikedByUsers([]);
    } finally {
      setLoadingLikes(false);
    }
  };

  const handleBack = () => {
    router.push(`/featured-prompts/view/${promptId}`);
  };

  return {
    loading,
    error,
    prompt,
    likedByUsers,
    loadingLikes,
    handleBack,
  };
}
