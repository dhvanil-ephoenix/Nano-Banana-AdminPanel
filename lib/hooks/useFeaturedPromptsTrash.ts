import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import {
  getDeletedFeaturedPrompts,
  restoreFeaturedPrompt,
  permanentlyDeleteFeaturedPrompt,
} from '@/lib/services/featured-prompt.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';

export type SortField = 'title' | 'deletedAt';
export type SortOrder = 'asc' | 'desc';

interface UseFeaturedPromptsTrashReturn {
  deletedPrompts: FeaturedPrompt[];
  filteredAndSortedPrompts: FeaturedPrompt[];
  userCache: Record<string, User>;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  hasActiveFilters: boolean;

  setSearchQuery: (query: string) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;

  handleView: (prompt: FeaturedPrompt) => void;
  handleRestoreClick: (prompt: FeaturedPrompt) => void;
  handleRestoreConfirm: () => Promise<void>;
  handlePermanentDeleteClick: (prompt: FeaturedPrompt) => void;
  handlePermanentDeleteConfirm: () => Promise<void>;

  restoreModal: { isOpen: boolean; prompt: FeaturedPrompt | null };
  permanentDeleteModal: { isOpen: boolean; prompt: FeaturedPrompt | null };
  setRestoreModal: (modal: { isOpen: boolean; prompt: FeaturedPrompt | null }) => void;
  setPermanentDeleteModal: (modal: { isOpen: boolean; prompt: FeaturedPrompt | null }) => void;
  formatTimestamp: (timestamp: any) => string | null;
}

export function useFeaturedPromptsTrash(): UseFeaturedPromptsTrashReturn {
  const router = useRouter();
  const { showToast } = useToast();

  const [deletedPrompts, setDeletedPrompts] = useState<FeaturedPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userCache, setUserCache] = useState<Record<string, User>>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('deletedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [restoreModal, setRestoreModal] = useState<{ isOpen: boolean; prompt: FeaturedPrompt | null }>({
    isOpen: false,
    prompt: null,
  });

  const [permanentDeleteModal, setPermanentDeleteModal] = useState<{ isOpen: boolean; prompt: FeaturedPrompt | null }>({
    isOpen: false,
    prompt: null,
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (deletedPrompts.length > 0) {
      fetchAllUsers();
    }
  }, [deletedPrompts]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const promptsData = await getDeletedFeaturedPrompts();
      setDeletedPrompts(promptsData);
    } catch (err) {
      console.error('Error fetching deleted featured prompts:', err);
      showToast('Failed to load deleted featured prompts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...deletedPrompts.map(p => p.createdBy),
          ...deletedPrompts.map(p => p.deletedBy).filter(Boolean) as string[]
        ])
      ];

      const users = await getUsersByIds(uniqueUserIds);
      const userMap = users.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>);

      setUserCache(userMap);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const formatTimestamp = (timestamp: any): string | null => {
    if (!timestamp) return null;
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
      return null;
    }
  };

  const handleView = (prompt: FeaturedPrompt) => {
    router.push(`/featured-prompts/view/${prompt.id}?from=trash`);
  };

  const handleRestoreClick = (prompt: FeaturedPrompt) => {
    setRestoreModal({ isOpen: true, prompt });
  };

  const handleRestoreConfirm = async () => {
    if (!restoreModal.prompt) return;

    try {
      await restoreFeaturedPrompt(restoreModal.prompt.id);
      setRestoreModal({ isOpen: false, prompt: null });
      await fetchData();
      showToast('Featured prompt restored successfully', 'success');
    } catch (err) {
      console.error('Error restoring featured prompt:', err);
      showToast('Failed to restore featured prompt', 'error');
    }
  };

  const handlePermanentDeleteClick = (prompt: FeaturedPrompt) => {
    setPermanentDeleteModal({ isOpen: true, prompt });
  };

  const handlePermanentDeleteConfirm = async () => {
    if (!permanentDeleteModal.prompt) return;

    try {
      await permanentlyDeleteFeaturedPrompt(permanentDeleteModal.prompt.id);
      setPermanentDeleteModal({ isOpen: false, prompt: null });
      await fetchData();
      showToast('Featured prompt permanently deleted', 'success');
    } catch (err) {
      console.error('Error permanently deleting featured prompt:', err);
      showToast('Failed to permanently delete featured prompt', 'error');
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredAndSortedPrompts = useMemo(() => {
    let filtered = [...deletedPrompts];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((prompt) => {
        if (prompt.title.toLowerCase().includes(query)) return true;
        if (prompt.tags && prompt.tags.some((tag) => tag.toLowerCase().includes(query))) return true;
        if (prompt.prompt.toLowerCase().includes(query)) return true;
        return false;
      });
    }

    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'title':
          aValue = (a.title || '').toLowerCase();
          bValue = (b.title || '').toLowerCase();
          break;
        case 'deletedAt':
          aValue = a.deletedAt?.toDate().getTime() || 0;
          bValue = b.deletedAt?.toDate().getTime() || 0;
          break;
        default:
          aValue = a.deletedAt?.toDate().getTime() || 0;
          bValue = b.deletedAt?.toDate().getTime() || 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [deletedPrompts, searchQuery, sortField, sortOrder]);

  const clearFilters = () => {
    setSearchQuery('');
    setSortField('deletedAt');
    setSortOrder('desc');
  };

  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '';
  }, [searchQuery]);

  return {
    deletedPrompts,
    filteredAndSortedPrompts,
    userCache,
    loading,
    error,
    searchQuery,
    sortField,
    sortOrder,
    hasActiveFilters,
    setSearchQuery,
    handleSort,
    clearFilters,
    handleView,
    handleRestoreClick,
    handleRestoreConfirm,
    handlePermanentDeleteClick,
    handlePermanentDeleteConfirm,
    restoreModal,
    permanentDeleteModal,
    setRestoreModal,
    setPermanentDeleteModal,
    formatTimestamp,
  };
}
