import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TryPromptGeneration } from '@/lib/types/try-prompt-generation.types';
import {
  getTryPromptGenerationById,
  getTryPromptGenerationsByBatchId,
} from '@/lib/services/try-prompt-generation.service';

export function useTryPromptHistoryDetails(generationId: string) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generation, setGeneration] = useState<TryPromptGeneration | null>(null);
  const [batchResults, setBatchResults] = useState<TryPromptGeneration[]>([]);

  useEffect(() => {
    fetchDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generationId]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const generationData = await getTryPromptGenerationById(generationId);
      if (!generationData) {
        setError('History record not found');
        setLoading(false);
        return;
      }
      setGeneration(generationData);

      const batch = await getTryPromptGenerationsByBatchId(generationData.batchId);
      // Keep a stable order: the currently-viewed record first, then the rest
      const sorted = [
        generationData,
        ...batch.filter((g) => g.id !== generationData.id),
      ];
      setBatchResults(sorted);

      setLoading(false);
    } catch (err) {
      console.error('Error fetching try prompt history details:', err);
      setError('Failed to load history details');
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: any): string => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date).replace(/,/g, '');
    } catch (error) {
      return 'Invalid date';
    }
  };

  const handleBack = () => {
    router.push('/try-prompt-history');
  };

  return {
    loading,
    error,
    generation,
    batchResults,
    formatTimestamp,
    handleBack,
  };
}
