import { useState, useEffect, useMemo, useCallback } from 'react';
import { Timestamp } from 'firebase/firestore';
import { useRouter, useSearchParams } from 'next/navigation';
import { Category, Subcategory } from '@/lib/types/category.types';
import { User } from '@/lib/types/user.types';
import { Country } from '@/lib/types/country.types';
import { TableColumn } from '@/lib/types/table.types';
import {
  getAllCategories,
  softDeleteCategory,
  softDeleteSubcategory,
  toggleCategoryActive,
  toggleSubcategoryActive,
  reshuffleCategories,
  revertCategoriesOrder,
  toggleCategoryShuffleLock,
} from '@/lib/services/category.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { countPromptsByCategory } from '@/lib/services/prompt.service';
import { getCountriesByCategory } from '@/lib/services/country.service';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';

export type SortField = 'name' | 'order' | 'searchCount' | 'subcategories' | 'createdAt' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';
export type SubcategoryFilter = 'all' | 'with' | 'without';

interface DeleteModalState {
  isOpen: boolean;
  type: 'category' | 'subcategory';
  categoryId: string | null;
  subcategoryId: string | null;
  name: string;
  promptsCount: number;
  countries: Country[];
  loadingUsage: boolean;
  deleting: boolean;
}

interface UseCategoriesListReturn {
  // Data
  categories: Category[];
  filteredAndSortedCategories: Category[];
  userCache: Record<string, User>;
  expandedCategories: Set<string>;
  
  // Loading states
  loading: boolean;
  
  // Filter states
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  subcategoryFilter: SubcategoryFilter;
  hasActiveFilters: boolean;

  // Columns state
  columns: TableColumn[];
  handleToggleColumn: (columnId: string) => void;
  handleResetColumns: () => void;
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  setSubcategoryFilter: (filter: SubcategoryFilter) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;
  toggleCategory: (categoryId: string) => void;
  
  // CRUD operations
  handleAddCategory: () => void;
  handleViewCategory: (categoryId: string) => void;
  handleEditCategory: (categoryId: string) => void;
  handleDeleteCategoryClick: (category: Category) => Promise<void>;
  handleToggleCategoryActive: (category: Category) => Promise<void>;
  handleToggleCategoryShuffleLock: (category: Category) => Promise<void>;
  handleToggleSubcategoryActive: (categoryId: string, subcategory: Subcategory) => Promise<void>;
  handleAddSubcategory: (categoryId: string) => void;
  handleEditSubcategory: (categoryId: string, subcategoryId: string) => void;
  handleDeleteSubcategoryClick: (categoryId: string, subcategory: Subcategory) => void;
  handleDeleteConfirm: () => Promise<void>;
  handleReshuffleCategories: () => Promise<void>;
  handleRevertCategoriesOrder: () => Promise<void>;
  
  // Delete modal
  deleteModal: DeleteModalState;
  setDeleteModal: (modal: Partial<DeleteModalState> & Pick<DeleteModalState, 'isOpen' | 'type' | 'categoryId' | 'subcategoryId' | 'name'>) => void;
  
  // Utilities
  formatTimestamp: (timestamp: any) => string | null;
}

export function useCategoriesList(): UseCategoriesListReturn {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  
  // Data states
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  
  // Filter states - initialize from URL params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortField, setSortField] = useState<SortField>((searchParams.get('sort') as SortField) || 'createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>(searchParams.get('order') as SortOrder || 'desc');
  const [subcategoryFilter, setSubcategoryFilter] = useState<SubcategoryFilter>((searchParams.get('sub') as SubcategoryFilter) || 'all');

  // Columns state
  const initialColumns: TableColumn[] = [
    { id: 'expand', label: '', isVisible: true, isFixed: true, widthClass: 'w-12' },
    { id: 'name', label: 'Name', isVisible: true, isFixed: true, widthClass: 'w-full', sortField: 'name' },
    { id: 'searches', label: 'Search Count', isVisible: true, widthClass: 'whitespace-nowrap', sortField: 'searchCount' },
    { id: 'subcategories', label: 'Subcategories', isVisible: true, widthClass: 'whitespace-nowrap', sortField: 'subcategories' },
    { id: 'status', label: 'Status', isVisible: true, widthClass: 'whitespace-nowrap' },
    { id: 'shuffleLock', label: 'Shuffle Lock', isVisible: false, widthClass: 'whitespace-nowrap' },
    { id: 'createdBy', label: 'Created By', isVisible: true, widthClass: 'w-48 whitespace-nowrap', sortField: 'createdAt' },
    { id: 'updatedBy', label: 'Updated By', isVisible: false, widthClass: 'w-48 whitespace-nowrap', sortField: 'updatedAt' },
    { id: 'actions', label: 'Actions', isVisible: true, isFixed: true, widthClass: 'whitespace-nowrap', align: 'right' },
  ];
  
  const [columns, setColumns] = useState<TableColumn[]>(initialColumns);
  const [isColumnsInitialized, setIsColumnsInitialized] = useState(false);

  // Load saved preferences from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('categories-table-columns');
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
  }, []); // Run only once on mount

  // Save preferences to localStorage whenever columns change
  useEffect(() => {
    if (isColumnsInitialized && typeof window !== 'undefined') {
      const toSave = columns.map(c => ({ id: c.id, isVisible: c.isVisible }));
      localStorage.setItem('categories-table-columns', JSON.stringify(toSave));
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
      localStorage.removeItem('categories-table-columns');
    }
  }, []);

  // Update URL when filters change
  const updateUrlParams = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (sortField !== 'createdAt') params.set('sort', sortField);
    if (sortOrder !== 'desc') params.set('order', sortOrder);
    if (subcategoryFilter !== 'all') params.set('sub', subcategoryFilter);
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/categories';
    router.replace(newUrl, { scroll: false });
  }, [searchQuery, sortField, sortOrder, subcategoryFilter, router]);

  // Update URL when filters change
  useEffect(() => {
    updateUrlParams();
  }, [searchQuery, sortField, sortOrder, subcategoryFilter, updateUrlParams]);
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<DeleteModalState>({
    isOpen: false,
    type: 'category',
    categoryId: null,
    subcategoryId: null,
    name: '',
    promptsCount: 0,
    countries: [],
    loadingUsage: false,
    deleting: false,
  });

  // Custom setter that handles partial updates with defaults
  const setDeleteModal = (modal: Partial<DeleteModalState> & Pick<DeleteModalState, 'isOpen' | 'type' | 'categoryId' | 'subcategoryId' | 'name'>) => {
    setDeleteModalState({
      promptsCount: 0,
      countries: [],
      loadingUsage: false,
      deleting: false,
      ...modal,
    });
  };

  // Fetch initial data
  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch all users when categories change
  useEffect(() => {
    if (categories.length > 0) {
      fetchAllUsers();
    }
  }, [categories]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await getAllCategories();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
      showToast('Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all unique users at once to avoid N+1 queries
  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...categories.map(c => c.createdBy),
          ...categories.map(c => c.updatedBy).filter(Boolean) as string[],
          ...categories.flatMap(c => 
            c.subcategories?.map(s => s.createdBy) || []
          ),
          ...categories.flatMap(c => 
            c.subcategories?.map(s => s.updatedBy).filter(Boolean) || []
          ) as string[],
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

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set<string>();
      if (!prev.has(categoryId)) {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // Navigation handlers
  const handleAddCategory = () => {
    router.push('/categories/add');
  };

  const handleViewCategory = (categoryId: string) => {
    router.push(`/categories/view/${categoryId}`);
  };

  const handleEditCategory = (categoryId: string) => {
    router.push(`/categories/edit/${categoryId}`);
  };

  const handleToggleCategoryActive = async (category: Category) => {
    try {
      const newActiveStatus = category.isActive === false;
      const updatedBy = user?.id || 'unknown';
      const updatedAt = Timestamp.now();
      await toggleCategoryActive(category.id, newActiveStatus, updatedBy);
      
      // Update local state instead of refetching all categories
      setCategories(prev => prev.map(cat => 
        cat.id === category.id 
          ? { ...cat, isActive: newActiveStatus, updatedBy, updatedAt } 
          : cat
      ));
      
      showToast(
        newActiveStatus ? 'Category activated' : 'Category deactivated',
        'success'
      );
    } catch (err) {
      console.error('Error toggling category active status:', err);
      showToast('Failed to update category status', 'error');
    }
  };

  const handleToggleCategoryShuffleLock = async (category: Category) => {
    try {
      const newLockStatus = !category.shuffleLock;
      const updatedBy = user?.id || 'unknown';
      const updatedAt = Timestamp.now();
      await toggleCategoryShuffleLock(category.id, newLockStatus, updatedBy);
      
      // Update local state instead of refetching
      setCategories(prev => prev.map(cat => 
        cat.id === category.id 
          ? { ...cat, shuffleLock: newLockStatus, updatedBy, updatedAt } 
          : cat
      ));
      
      showToast(
        newLockStatus ? 'Category excluded from reshuffling' : 'Category included in reshuffling',
        'success'
      );
    } catch (err) {
      console.error('Error toggling category shuffle lock status:', err);
      showToast('Failed to update category shuffle lock', 'error');
    }
  };

  const handleToggleSubcategoryActive = async (categoryId: string, subcategory: Subcategory) => {
    try {
      const newActiveStatus = subcategory.isActive === false;
      const updatedBy = user?.id || 'unknown';
      const updatedAt = Timestamp.now();
      await toggleSubcategoryActive(categoryId, subcategory.id, newActiveStatus, updatedBy);
      
      // Update local state instead of refetching
      setCategories(prev => prev.map(cat => {
        if (cat.id !== categoryId) return cat;
        return {
          ...cat,
          subcategories: cat.subcategories?.map(sub =>
            sub.id === subcategory.id
              ? { ...sub, isActive: newActiveStatus, updatedBy, updatedAt }
              : sub
          )
        };
      }));
      
      showToast(
        newActiveStatus ? 'Subcategory activated' : 'Subcategory deactivated',
        'success'
      );
    } catch (err) {
      console.error('Error toggling subcategory active status:', err);
      showToast('Failed to update subcategory status', 'error');
    }
  };

  const handleDeleteCategoryClick = async (category: Category) => {
    // Open modal with loading state
    setDeleteModalState({
      isOpen: true,
      type: 'category',
      categoryId: category.id,
      subcategoryId: null,
      name: category.name,
      promptsCount: 0,
      countries: [],
      loadingUsage: true,
      deleting: false,
    });

    // Fetch usage data
    try {
      const [promptsCount, countries] = await Promise.all([
        countPromptsByCategory(category.id),
        getCountriesByCategory(category.id),
      ]);

      setDeleteModalState(prev => ({
        ...prev,
        promptsCount,
        countries,
        loadingUsage: false,
      }));
    } catch (err) {
      console.error('Error fetching category usage:', err);
      setDeleteModalState(prev => ({
        ...prev,
        loadingUsage: false,
      }));
    }
  };

  const handleAddSubcategory = (categoryId: string) => {
    router.push(`/categories/${categoryId}/subcategories/add`);
  };

  const handleEditSubcategory = (categoryId: string, subcategoryId: string) => {
    router.push(`/categories/${categoryId}/subcategories/edit/${subcategoryId}`);
  };

  const handleDeleteSubcategoryClick = (categoryId: string, subcategory: Subcategory) => {
    setDeleteModalState({
      isOpen: true,
      type: 'subcategory',
      categoryId,
      subcategoryId: subcategory.id,
      name: subcategory.name,
      promptsCount: 0,
      countries: [],
      loadingUsage: false,
      deleting: false,
    });
  };

  const handleDeleteConfirm = async () => {
    try {
      // Set deleting state
      setDeleteModalState(prev => ({ ...prev, deleting: true }));
      
      if (deleteModalState.type === 'category' && deleteModalState.categoryId) {
        // Get current user ID for soft delete (you may want to get actual logged-in user)
        const currentUserId = categories.find(c => c.id === deleteModalState.categoryId)?.createdBy || 'unknown';
        await softDeleteCategory(deleteModalState.categoryId, currentUserId);
      } else if (
        deleteModalState.type === 'subcategory' &&
        deleteModalState.categoryId &&
        deleteModalState.subcategoryId
      ) {
        // Get current user ID for soft delete
        const category = categories.find(c => c.id === deleteModalState.categoryId);
        const currentUserId = category?.createdBy || 'unknown';
        await softDeleteSubcategory(deleteModalState.categoryId, deleteModalState.subcategoryId, currentUserId);
      }
      setDeleteModalState({
        isOpen: false,
        type: 'category',
        categoryId: null,
        subcategoryId: null,
        name: '',
        promptsCount: 0,
        countries: [],
        loadingUsage: false,
        deleting: false,
      });
      await fetchCategories();
      showToast(`${deleteModalState.type === 'category' ? 'Category' : 'Subcategory'} moved to trash`, 'success');
    } catch (err) {
      console.error('Error deleting:', err);
      showToast(`Failed to delete ${deleteModalState.type}`, 'error');
      // Reset deleting state on error
      setDeleteModalState(prev => ({ ...prev, deleting: false }));
    }
  };

  const handleReshuffleCategories = async () => {
    try {
      await reshuffleCategories(user?.id || 'unknown');
      showToast('Categories reshuffled successfully', 'success');
    } catch (err) {
      console.error('Error reshuffling categories:', err);
      showToast('Failed to reshuffle categories', 'error');
    }
  };

  const handleRevertCategoriesOrder = async () => {
    try {
      await revertCategoriesOrder(user?.id || 'unknown');
      showToast('Category order reverted successfully', 'success');
    } catch (err) {
      console.error('Error reverting categories order:', err);
      showToast('Failed to revert category order', 'error');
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

  // Filter and Sort Categories
  const filteredAndSortedCategories = useMemo(() => {
    let filtered = [...categories];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((category) => {
        if (category.name.toLowerCase().includes(query)) {
          return true;
        }
        if (category.subcategories && category.subcategories.length > 0) {
          return category.subcategories.some((sub) =>
            sub.name.toLowerCase().includes(query)
          );
        }
        return false;
      });
    }

    // Subcategory filter
    if (subcategoryFilter === 'with') {
      filtered = filtered.filter(
        (category) => category.subcategories && category.subcategories.length > 0
      );
    } else if (subcategoryFilter === 'without') {
      filtered = filtered.filter(
        (category) => !category.subcategories || category.subcategories.length === 0
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'name':
          aValue = (a.name || '').toLowerCase();
          bValue = (b.name || '').toLowerCase();
          break;
        case 'order':
          aValue = a.order || 0;
          bValue = b.order || 0;
          break;
        case 'searchCount':
          aValue = a.searchCount || 0;
          bValue = b.searchCount || 0;
          break;
        case 'subcategories':
          aValue = a.subcategories?.length || 0;
          bValue = b.subcategories?.length || 0;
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
          aValue = a.order || 0;
          bValue = b.order || 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [categories, searchQuery, sortField, sortOrder, subcategoryFilter]);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSortField('createdAt');
    setSortOrder('desc');
    setSubcategoryFilter('all');
  };

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      subcategoryFilter !== 'all'
    );
  }, [searchQuery, subcategoryFilter]);

  return {
    // Data
    categories,
    filteredAndSortedCategories,
    userCache,
    expandedCategories,
    
    // Loading states
    loading,
    
    // Filter states
    searchQuery,
    sortField,
    sortOrder,
    subcategoryFilter,
    // Columns state
    columns,
    handleToggleColumn,
    handleResetColumns,
    hasActiveFilters,
    
    // Actions
    setSearchQuery,
    setSortField,
    setSortOrder,
    setSubcategoryFilter,
    handleSort,
    clearFilters,
    toggleCategory,
    
    // CRUD operations
    handleAddCategory,
    handleViewCategory,
    handleEditCategory,
    handleDeleteCategoryClick,
    handleToggleCategoryActive,
    handleToggleCategoryShuffleLock,
    handleToggleSubcategoryActive,
    handleAddSubcategory,
    handleEditSubcategory,
    handleDeleteSubcategoryClick,
    handleDeleteConfirm,
    handleReshuffleCategories,
    handleRevertCategoriesOrder,
    
    // Delete modal
    deleteModal: deleteModalState,
    setDeleteModal,
    
    // Utilities
    formatTimestamp,
  };
}
