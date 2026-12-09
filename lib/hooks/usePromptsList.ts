import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { Prompt } from '@/lib/types/prompt.types';
import { Category } from '@/lib/types/category.types';
import { User } from '@/lib/types/user.types';
import { TableColumn } from '@/lib/types/table.types';
import {
  getAllPrompts,
  softDeletePrompt,
  toggleTrending,
  reshufflePrompts,
  revertReshufflePrompts,
  togglePromptShuffleLock,
  updatePromptOrder,
} from '@/lib/services/prompt.service';
import { getAllCategories } from '@/lib/services/category.service';
import { getUserById, getUsersByIds } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';

export type SortField = 'defaultOrder' | 'currentOrder' | 'title' | 'likes' | 'createdAt' | 'searchCount' | 'saveCount' | 'category' | 'model' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';
export type TrendingFilter = 'all' | 'trending' | 'not-trending';

interface UsePromptsListReturn {
  // Data
  prompts: Prompt[];
  categories: Category[];
  filteredAndSortedPrompts: Prompt[];
  userCache: Record<string, User>;

  // Loading states
  loading: boolean;
  isReshuffling: boolean;

  // Filter states
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  categoryFilter: string;
  subcategoryFilter: string;
  trendingFilter: TrendingFilter;
  availableSubcategories: any[];
  hasActiveFilters: boolean;

  // Columns state
  columns: TableColumn[];
  handleToggleColumn: (columnId: string) => void;
  handleResetColumns: () => void;

  // Actions
  setSearchQuery: (query: string) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  setCategoryFilter: (category: string) => void;
  setSubcategoryFilter: (subcategory: string) => void;
  setTrendingFilter: (filter: TrendingFilter) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;

  // CRUD operations
  handleAddPrompt: () => void;
  handleView: (prompt: Prompt) => void;
  handleEdit: (prompt: Prompt) => void;
  handleDeleteClick: (prompt: Prompt) => void;
  handleDeleteConfirm: () => Promise<void>;
  handleToggleTrending: (promptId: string, isTrending: boolean) => Promise<void>;
  handleToggleShuffleLock: (promptId: string, currentStatus: boolean) => Promise<void>;
  handleUpdateOrder: (promptId: string, newOrder: number) => Promise<void>;
  handleReshuffle: () => Promise<void>;
  handleRevertReshuffle: () => Promise<void>;

  // Delete modal
  deleteModal: {
    isOpen: boolean;
    prompt: Prompt | null;
  };
  setDeleteModal: (modal: { isOpen: boolean; prompt: Prompt | null }) => void;

  // Utilities
  getCategoryName: (categoryId: string) => string;
  getSubcategoryName: (categoryId: string, subcategoryId: string) => string;
  formatTimestamp: (timestamp: any) => string | null;
}

export function usePromptsList(): UsePromptsListReturn {
  const router = useRouter();
  const { showToast } = useToast();
  const { user: currentUser } = useAuth();
  const searchParams = useSearchParams();

  // Data states
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReshuffling, setIsReshuffling] = useState(false);
  const [userCache, setUserCache] = useState<Record<string, User>>({});

  // Filter states - initialize from URL params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortField, setSortField] = useState<SortField>((searchParams.get('sort') as SortField) || 'createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>(searchParams.get('order') as SortOrder || 'desc');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('cat') || 'all');
  const [subcategoryFilter, setSubcategoryFilter] = useState(searchParams.get('subcat') || 'all');
  const [trendingFilter, setTrendingFilter] = useState<TrendingFilter>(searchParams.get('trending') as TrendingFilter || 'all');

  // Columns state
  const initialColumns: TableColumn[] = [
    { id: 'image', label: 'Image', isVisible: true, isFixed: true, widthClass: 'w-24' },
    { id: 'title', label: 'Title', isVisible: true, isFixed: true, widthClass: 'w-40', sortField: 'title' },
    { id: 'category', label: 'Category', isVisible: true, widthClass: 'w-44', sortField: 'category' },
    { id: 'model', label: 'Model', isVisible: true, widthClass: 'w-48', sortField: 'model' },
    { id: 'trending', label: 'Trending', isVisible: true, widthClass: 'w-20' },
    { id: 'shuffleLock', label: 'Shuffle Lock', isVisible: false, widthClass: 'w-28' },
    { id: 'likes', label: 'Likes', isVisible: false, widthClass: 'w-20', sortField: 'likes' },
    { id: 'searches', label: 'Searches', isVisible: false, widthClass: 'w-24', sortField: 'searchCount' },
    { id: 'createdBy', label: 'Created By', isVisible: true, widthClass: 'w-48', sortField: 'createdAt' },
    { id: 'updatedBy', label: 'Updated By', isVisible: false, widthClass: 'w-48', sortField: 'updatedAt' },
    { id: 'actions', label: 'Actions', isVisible: true, isFixed: true, widthClass: 'w-32', align: 'right' },
  ];
  
  const [columns, setColumns] = useState<TableColumn[]>(initialColumns);
  const [isColumnsInitialized, setIsColumnsInitialized] = useState(false);

  // Load saved preferences from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('prompts-table-columns');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setColumns((prev) => 
            prev.map(col => {
              const savedCol = parsed.find((p: any) => p.id === col.id);
              // Only apply saved visibility if column is not fixed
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
  }, []); // Run only once on mount

  // Save preferences to localStorage whenever columns change
  useEffect(() => {
    if (isColumnsInitialized && typeof window !== 'undefined') {
      // Save only id and visibility state to keep it lightweight
      const toSave = columns.map(c => ({ id: c.id, isVisible: c.isVisible }));
      localStorage.setItem('prompts-table-columns', JSON.stringify(toSave));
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
      localStorage.removeItem('prompts-table-columns');
    }
  }, []);

  // Update URL when filters change
  const updateUrlParams = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (sortField !== 'createdAt') params.set('sort', sortField);
    if (sortOrder !== 'desc') params.set('order', sortOrder);
    if (categoryFilter !== 'all') params.set('cat', categoryFilter);
    if (subcategoryFilter !== 'all') params.set('subcat', subcategoryFilter);
    if (trendingFilter !== 'all') params.set('trending', trendingFilter);
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/prompts';
    router.replace(newUrl, { scroll: false });
  }, [searchQuery, sortField, sortOrder, categoryFilter, subcategoryFilter, trendingFilter, router]);

  // Update URL when filters change
  useEffect(() => {
    updateUrlParams();
  }, [searchQuery, sortField, sortOrder, categoryFilter, subcategoryFilter, trendingFilter, updateUrlParams]);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    prompt: Prompt | null;
  }>({
    isOpen: false,
    prompt: null,
  });

  // Fetch initial data
  useEffect(() => {
    fetchData();
  }, []);

  // Fetch all users when prompts change
  useEffect(() => {
    if (prompts.length > 0) {
      fetchAllUsers();
    }
  }, [prompts]);

  // Reset subcategory filter when category changes
  useEffect(() => {
    if (categoryFilter === 'all') {
      setSubcategoryFilter('all');
    }
  }, [categoryFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [promptsData, categoriesData] = await Promise.all([
        getAllPrompts(),
        getAllCategories(),
      ]);
      setPrompts(promptsData);
      setCategories(categoriesData);
    } catch (err) {
      console.error('Error fetching data:', err);
      showToast('Failed to load prompts', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all unique users at once to avoid N+1 queries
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

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  const getSubcategoryName = (categoryId: string, subcategoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    const subcategory = category?.subcategories?.find(
      (s) => s.id === subcategoryId
    );
    return subcategory?.name || 'Unknown';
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

  // Navigation handlers
  const handleAddPrompt = () => {
    // Clear any stale try prompt data when starting a new prompt
    sessionStorage.removeItem('tryPromptFormData');
    router.push('/prompts/add');
  };

  const handleView = (prompt: Prompt) => {
    router.push(`/prompts/view/${prompt.id}`);
  };

  const handleEdit = (prompt: Prompt) => {
    router.push(`/prompts/edit/${prompt.id}`);
  };

  const handleDeleteClick = (prompt: Prompt) => {
    setDeleteModal({
      isOpen: true,
      prompt,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.prompt) return;

    try {
      // Get current user ID for soft delete
      const currentUserId = currentUser?.id || '';

      if (!currentUserId) {
        console.warn('No current user ID available for deletedBy field');
      }

      await softDeletePrompt(deleteModal.prompt.id, currentUserId);
      setDeleteModal({ isOpen: false, prompt: null });
      await fetchData();
      showToast('Prompt moved to trash', 'success');
    } catch (err) {
      console.error('Error deleting prompt:', err);
      showToast('Failed to delete prompt', 'error');
    }
  };

  const handleToggleTrending = async (promptId: string, isTrending: boolean) => {
    try {
      const updatedBy = currentUser?.id || 'unknown';
      const updatedAt = Timestamp.now();
      await toggleTrending(promptId, !isTrending, updatedBy);
      
      // Update local state instead of refetching all prompts
      setPrompts(prev => prev.map(prompt =>
        prompt.id === promptId
          ? { ...prompt, isTrending: !isTrending, updatedBy, updatedAt }
          : prompt
      ));
      
      showToast(`Prompt ${!isTrending ? 'marked as' : 'removed from'} trending`, 'success');
    } catch (err) {
      console.error('Error toggling trending:', err);
      showToast('Failed to update trending status', 'error');
    }
  };

  const handleToggleShuffleLock = async (promptId: string, currentStatus: boolean) => {
    try {
      const updatedBy = currentUser?.id || 'unknown';
      const updatedAt = Timestamp.now();
      await togglePromptShuffleLock(promptId, currentStatus);
      
      // Update local state instead of refetching all prompts
      setPrompts(prev => prev.map(prompt =>
        prompt.id === promptId
          ? { ...prompt, shuffleLock: !currentStatus, updatedBy, updatedAt }
          : prompt
      ));
      
      showToast(`Shuffle lock ${!currentStatus ? 'enabled' : 'disabled'}`, 'success');
    } catch (err) {
      console.error('Error toggling shuffle lock:', err);
      showToast('Failed to toggle shuffle lock', 'error');
    }
  };

  const handleUpdateOrder = async (promptId: string, newOrder: number) => {
    const prompt = prompts.find((p) => p.id === promptId);
    const previousOrder = prompt?.order?.current ?? prompt?.order?.default ?? 0;

    if (newOrder === previousOrder) return;

    try {
      await updatePromptOrder(promptId, newOrder);

      // Update local state instead of refetching all prompts
      setPrompts(prev => prev.map(p =>
        p.id === promptId
          ? { ...p, order: { default: p.order?.default ?? newOrder, current: newOrder } }
          : p
      ));

      showToast('Prompt order updated', 'success');
    } catch (err) {
      console.error('Error updating prompt order:', err);
      showToast('Failed to update prompt order', 'error');
    }
  };

  const handleReshuffle = async () => {
    try {
      setIsReshuffling(true);
      await reshufflePrompts();
      showToast('Prompts reshuffled successfully', 'success');
    } catch (err) {
      console.error('Error reshuffling:', err);
      showToast('Failed to reshuffle prompts', 'error');
    } finally {
      setIsReshuffling(false);
    }
  };

  const handleRevertReshuffle = async () => {
    try {
      setIsReshuffling(true);
      await revertReshufflePrompts();
      showToast('Prompt order reverted successfully', 'success');
    } catch (err) {
      console.error('Error reverting reshuffle:', err);
      showToast('Failed to revert prompt order', 'error');
    } finally {
      setIsReshuffling(false);
    }
  };

  // Sorting handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Get subcategories for selected category
  const availableSubcategories = useMemo(() => {
    if (categoryFilter === 'all') return [];
    const category = categories.find((c) => c.id === categoryFilter);
    return category?.subcategories || [];
  }, [categoryFilter, categories]);

  // Filter and Sort Prompts
  const filteredAndSortedPrompts = useMemo(() => {
    let filtered = [...prompts];

    // Search filter (title, tags, or prompt content)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((prompt) => {
        if (prompt.title.toLowerCase().includes(query)) return true;
        if (prompt.tags && prompt.tags.some((tag) => tag.toLowerCase().includes(query))) return true;
        if (prompt.prompt.toLowerCase().includes(query)) return true;
        return false;
      });
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((prompt) => prompt.categoryId === categoryFilter);
    }

    // Subcategory filter
    if (subcategoryFilter !== 'all') {
      filtered = filtered.filter((prompt) => prompt.subCategoryId === subcategoryFilter);
    }

    // Trending filter
    if (trendingFilter === 'trending') {
      filtered = filtered.filter((prompt) => prompt.isTrending);
    } else if (trendingFilter === 'not-trending') {
      filtered = filtered.filter((prompt) => !prompt.isTrending);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'defaultOrder':
          aValue = a.order?.default ?? (a.createdAt?.toDate().getTime() || 0);
          bValue = b.order?.default ?? (b.createdAt?.toDate().getTime() || 0);
          break;
        case 'currentOrder':
          aValue = a.order?.current ?? (a.createdAt?.toDate().getTime() || 0);
          bValue = b.order?.current ?? (b.createdAt?.toDate().getTime() || 0);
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
        case 'saveCount':
          aValue = a.savesCount || 0;
          bValue = b.savesCount || 0;
          break;
        case 'category':
          aValue = getCategoryName(a.categoryId).toLowerCase();
          bValue = getCategoryName(b.categoryId).toLowerCase();
          break;
        case 'model':
          aValue = a.preferredModel?.provider
            ? `${a.preferredModel.provider}-${a.preferredModel.model}`.toLowerCase()
            : 'zzz-default';
          bValue = b.preferredModel?.provider
            ? `${b.preferredModel.provider}-${b.preferredModel.model}`.toLowerCase()
            : 'zzz-default';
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
          aValue = a.createdAt?.toDate().getTime() || 0;
          bValue = b.createdAt?.toDate().getTime() || 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [prompts, searchQuery, sortField, sortOrder, categoryFilter, subcategoryFilter, trendingFilter, categories]);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSortField('createdAt');
    setSortOrder('desc');
    setCategoryFilter('all');
    setSubcategoryFilter('all');
    setTrendingFilter('all');
  };

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      categoryFilter !== 'all' ||
      subcategoryFilter !== 'all' ||
      trendingFilter !== 'all'
    );
  }, [searchQuery, categoryFilter, subcategoryFilter, trendingFilter]);

  return {
    // Data
    prompts,
    categories,
    filteredAndSortedPrompts,
    userCache,

    // Loading states
    loading,
    isReshuffling,

    // Filter states
    searchQuery,
    sortField,
    sortOrder,
    categoryFilter,
    subcategoryFilter,
    trendingFilter,
    availableSubcategories,
    hasActiveFilters,

    // Columns state
    columns,
    handleToggleColumn,
    handleResetColumns,

    // Actions
    setSearchQuery,
    setSortField,
    setSortOrder,
    setCategoryFilter,
    setSubcategoryFilter,
    setTrendingFilter,
    handleSort,
    clearFilters,

    // CRUD operations
    handleAddPrompt,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    handleToggleTrending,
    handleToggleShuffleLock,
    handleUpdateOrder,
    handleReshuffle,
    handleRevertReshuffle,

    // Delete modal
    deleteModal,
    setDeleteModal,

    // Utilities
    getCategoryName,
    getSubcategoryName,
    formatTimestamp,
  };
}
