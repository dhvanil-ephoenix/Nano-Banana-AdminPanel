import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import { Category } from '@/lib/types/category.types';
import { TableColumn } from '@/lib/types/table.types';
import {
  getAllFeaturedPrompts,
  softDeleteFeaturedPrompt,
  toggleFeaturedActive,

} from '@/lib/services/featured-prompt.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { getAllCategories } from '@/lib/services/category.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';

export type SortField = 'order' | 'title' | 'likes' | 'createdAt' | 'searchCount' | 'model' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

interface UseFeaturedPromptsListReturn {
  prompts: FeaturedPrompt[];
  filteredAndSortedPrompts: FeaturedPrompt[];
  userCache: Record<string, User>;
  categoryCache: Record<string, Category>;
  loading: boolean;
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  hasActiveFilters: boolean;

  columns: TableColumn[];
  handleToggleColumn: (columnId: string) => void;
  handleResetColumns: () => void;

  setSearchQuery: (query: string) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;

  handleAddPrompt: () => void;
  handleView: (prompt: FeaturedPrompt) => void;
  handleEdit: (prompt: FeaturedPrompt) => void;
  handleDeleteClick: (prompt: FeaturedPrompt) => void;
  handleDeleteConfirm: () => Promise<void>;
  handleToggleActive: (promptId: string, isActive: boolean) => Promise<void>;

  deleteModal: { isOpen: boolean; prompt: FeaturedPrompt | null };
  setDeleteModal: (modal: { isOpen: boolean; prompt: FeaturedPrompt | null }) => void;
  formatTimestamp: (timestamp: any) => string | null;
}

export function useFeaturedPromptsList(): UseFeaturedPromptsListReturn {
  const router = useRouter();
  const { showToast } = useToast();
  const { user: currentUser } = useAuth();
  const searchParams = useSearchParams();

  const [prompts, setPrompts] = useState<FeaturedPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [categoryCache, setCategoryCache] = useState<Record<string, Category>>({});

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortField, setSortField] = useState<SortField>((searchParams.get('sort') as SortField) || 'order');
  const [sortOrder, setSortOrder] = useState<SortOrder>(searchParams.get('order') as SortOrder || 'asc');

  const initialColumns: TableColumn[] = [
    { id: 'order', label: 'Order', isVisible: true, isFixed: true, widthClass: 'w-24', sortField: 'order' },
    { id: 'image', label: 'Image', isVisible: true, isFixed: true, widthClass: 'w-24' },
    { id: 'title', label: 'Title', isVisible: true, widthClass: 'w-48', sortField: 'title' },
    { id: 'model', label: 'Model', isVisible: true, widthClass: 'w-48', sortField: 'model' },
    { id: 'isActive', label: 'Active', isVisible: true, widthClass: 'w-24' },
    { id: 'likes', label: 'Likes', isVisible: true, widthClass: 'w-24', sortField: 'likes' },
    { id: 'createdBy', label: 'Created By', isVisible: true, widthClass: 'w-48', sortField: 'createdAt' },
    { id: 'updatedBy', label: 'Updated By', isVisible: false, widthClass: 'w-48', sortField: 'updatedAt' },
    { id: 'actions', label: 'Actions', isVisible: true, isFixed: true, widthClass: 'w-40', align: 'right' },
  ];
  
  const [columns, setColumns] = useState<TableColumn[]>(initialColumns);
  const [isColumnsInitialized, setIsColumnsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('featured-prompts-table-columns');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setColumns((prev) => 
            prev.map(col => {
              const savedCol = parsed.find((p: any) => p.id === col.id);
              if (savedCol && !col.isFixed) {
                return { ...col, isVisible: savedCol.isVisible };
              }
              return col;
            })
          );
        } catch (e) {
          console.error('Failed to parse column preferences', e);
        }
      }
    }
    setIsColumnsInitialized(true);
  }, []);

  useEffect(() => {
    if (isColumnsInitialized && typeof window !== 'undefined') {
      const toSave = columns.map(c => ({ id: c.id, isVisible: c.isVisible }));
      localStorage.setItem('featured-prompts-table-columns', JSON.stringify(toSave));
    }
  }, [columns, isColumnsInitialized]);

  const handleToggleColumn = useCallback((columnId: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId && !col.isFixed
          ? { ...col, isVisible: !col.isVisible }
          : col
      )
    );
  }, []);

  const handleResetColumns = useCallback(() => {
    setColumns(initialColumns);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('featured-prompts-table-columns');
    }
  }, []);

  const updateUrlParams = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (sortField !== 'order') params.set('sort', sortField);
    if (sortOrder !== 'asc') params.set('order', sortOrder);
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/featured-prompts';
    router.replace(newUrl, { scroll: false });
  }, [searchQuery, sortField, sortOrder, router]);

  useEffect(() => {
    updateUrlParams();
  }, [searchQuery, sortField, sortOrder, updateUrlParams]);

  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; prompt: FeaturedPrompt | null }>({
    isOpen: false,
    prompt: null,
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      await Promise.all([fetchData(), fetchAllCategories()]);
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (prompts.length > 0) {
      fetchAllUsers();
    }
  }, [prompts]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const promptsData = await getAllFeaturedPrompts();
      setPrompts(promptsData);
    } catch (err) {
      console.error('Error fetching data:', err);
      showToast('Failed to load featured prompts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllCategories = async () => {
    try {
      const cats = await getAllCategories();
      const cacheMap: Record<string, Category> = {};
      cats.forEach(c => cacheMap[c.id] = c);
      setCategoryCache(cacheMap);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...prompts.map(p => p.createdBy),
          ...prompts.map(p => p.updatedBy).filter(Boolean) as string[]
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

  const handleAddPrompt = () => {
    sessionStorage.removeItem('addFeaturedPromptDraft');
    router.push('/featured-prompts/add');
  };

  const handleView = (prompt: FeaturedPrompt) => {
    router.push(`/featured-prompts/view/${prompt.id}`);
  };

  const handleEdit = (prompt: FeaturedPrompt) => {
    router.push(`/featured-prompts/edit/${prompt.id}`);
  };

  const handleDeleteClick = (prompt: FeaturedPrompt) => {
    setDeleteModal({ isOpen: true, prompt });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.prompt) return;

    try {
      const currentUserId = currentUser?.id || '';
      await softDeleteFeaturedPrompt(deleteModal.prompt.id, currentUserId);
      setDeleteModal({ isOpen: false, prompt: null });
      await fetchData();
      showToast('Featured prompt moved to trash', 'success');
    } catch (err) {
      console.error('Error deleting featured prompt:', err);
      showToast('Failed to delete featured prompt', 'error');
    }
  };

  const handleToggleActive = async (promptId: string, isActive: boolean) => {
    try {
      const updatedBy = currentUser?.id || 'unknown';
      const updatedAt = Timestamp.now();
      await toggleFeaturedActive(promptId, !isActive, updatedBy);
      
      setPrompts(prev => prev.map(prompt =>
        prompt.id === promptId
          ? { ...prompt, isActive: !isActive, updatedBy, updatedAt }
          : prompt
      ));
      
      showToast(`Featured prompt ${!isActive ? 'activated' : 'deactivated'}`, 'success');
    } catch (err) {
      console.error('Error toggling active status:', err);
      showToast('Failed to update active status', 'error');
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
    let filtered = [...prompts];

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
        case 'order':
          aValue = a.order ?? 0;
          bValue = b.order ?? 0;
          break;
        case 'title':
          aValue = (a.title || '').toLowerCase();
          bValue = (b.title || '').toLowerCase();
          break;
        case 'likes':
          aValue = a.likesCount || 0;
          bValue = b.likesCount || 0;
          break;
        case 'searchCount':
          aValue = a.searchCount || 0;
          bValue = b.searchCount || 0;
          break;
        case 'model':
          aValue = a.preferredModel?.provider ? `${a.preferredModel.provider}-${a.preferredModel.model}`.toLowerCase() : 'zzz-default';
          bValue = b.preferredModel?.provider ? `${b.preferredModel.provider}-${b.preferredModel.model}`.toLowerCase() : 'zzz-default';
          break;
        case 'createdAt':
          aValue = a.createdAt?.toDate().getTime() || 0;
          bValue = b.createdAt?.toDate().getTime() || 0;
          break;
        case 'updatedAt':
          aValue = a.updatedAt?.toDate().getTime() || 0;
          bValue = b.updatedAt?.toDate().getTime() || 0;
          break;
        default:
          aValue = a.order ?? 0;
          bValue = b.order ?? 0;
      }

      if (aValue === bValue) {
        // Tiebreaker by createdAt desc
        const aDate = a.createdAt?.toDate().getTime() || 0;
        const bDate = b.createdAt?.toDate().getTime() || 0;
        return bDate - aDate;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [prompts, searchQuery, sortField, sortOrder]);

  const clearFilters = () => {
    setSearchQuery('');
    setSortField('order');
    setSortOrder('asc');
  };

  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '';
  }, [searchQuery]);

  return {
    prompts,
    filteredAndSortedPrompts,
    userCache,
    categoryCache,
    loading,
    searchQuery,
    sortField,
    sortOrder,
    hasActiveFilters,
    columns,
    handleToggleColumn,
    handleResetColumns,
    setSearchQuery,
    setSortField,
    setSortOrder,
    handleSort,
    clearFilters,
    handleAddPrompt,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    handleToggleActive,
    deleteModal,
    setDeleteModal,
    formatTimestamp,
  };
}
