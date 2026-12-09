import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/types/user.types';
import { TableColumn } from '@/lib/types/table.types';
import {
  getAllUsers,
  softDeleteUser,
  getUsersByIds,
  updateUser,
} from '@/lib/services/user.service';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { useTestModeContext } from '@/lib/contexts/TestModeContext';

export type SortField = 'name' | 'email' | 'role' | 'provider' | 'createdAt' | 'lastLogin';
export type SortOrder = 'asc' | 'desc';
export type RoleFilter = 'all' | 'admin' | 'user';
export type ProviderFilter = 'all' | 'google' | 'apple' | 'manual';

interface UseUsersListReturn {
  // Data
  users: User[];
  paginatedUsers: User[];
  userCache: Record<string, User>;
  
  // Loading states
  loading: boolean;
  
  // Filter states
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  roleFilter: RoleFilter;
  providerFilter: ProviderFilter;
  hasActiveFilters: boolean;
  
  // Columns state
  columns: TableColumn[];
  handleToggleColumn: (columnId: string) => void;
  handleResetColumns: () => void;
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  setRoleFilter: (role: RoleFilter) => void;
  setProviderFilter: (provider: ProviderFilter) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;
  
  // CRUD operations
  handleAddUser: () => void;
  handleView: (user: User) => void;
  handleEdit: (user: User) => void;
  handleDeleteClick: (user: User) => void;
  handleDeleteConfirm: () => Promise<void>;
  
  // Delete modal
  deleteModal: {
    isOpen: boolean;
    user: User | null;
  };
  setDeleteModal: (modal: { isOpen: boolean; user: User | null }) => void;

  // Test user toggle + confirmation modal
  testUserModal: {
    isOpen: boolean;
    user: User | null;
    nextValue: boolean;
  };
  setTestUserModal: (modal: { isOpen: boolean; user: User | null; nextValue: boolean }) => void;
  handleToggleTestUserClick: (user: User) => void;
  handleToggleTestUserConfirm: () => Promise<void>;

  // Utilities
  formatTimestamp: (timestamp: Timestamp) => string;
}

export function useUsersList(): UseUsersListReturn {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const { refreshTestUserIds } = useTestModeContext();

  // Data states
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>('all');
  
  // Columns configuration
  const initialColumns: TableColumn[] = [
    { id: 'name', label: 'Name', isVisible: true, sortField: 'name' },
    { id: 'provider', label: 'Provider', isVisible: true, sortField: 'provider' },
    { id: 'role', label: 'Role', isVisible: true, sortField: 'role' },
    { id: 'isTestUser', label: 'Test User', isVisible: true, align: 'center' },
    { id: 'language', label: 'Language', isVisible: true },
    { id: 'createdAt', label: 'Created At', isVisible: true, sortField: 'createdAt' },
    { id: 'createdBy', label: 'Created By', isVisible: false },
    { id: 'lastLogin', label: 'Last Login', isVisible: false, sortField: 'lastLogin' },
    { id: 'actions', label: 'Actions', isVisible: true, isFixed: true, align: 'right' },
  ];

  const [columns, setColumns] = useState<TableColumn[]>(initialColumns);
  const [isColumnsInitialized, setIsColumnsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('users-table-columns');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setColumns((prev) =>
            prev.map((col) => {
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
      const toSave = columns.map((c) => ({ id: c.id, isVisible: c.isVisible }));
      localStorage.setItem('users-table-columns', JSON.stringify(toSave));
    }
  }, [columns, isColumnsInitialized]);

  const handleToggleColumn = (columnId: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId && !col.isFixed
          ? { ...col, isVisible: !col.isVisible }
          : col
      )
    );
  };

  const handleResetColumns = () => {
    setColumns(initialColumns);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('users-table-columns');
    }
  };
  
  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    user: User | null;
  }>({
    isOpen: false,
    user: null,
  });

  // Test user toggle confirmation modal state
  const [testUserModal, setTestUserModal] = useState<{
    isOpen: boolean;
    user: User | null;
    nextValue: boolean;
  }>({
    isOpen: false,
    user: null,
    nextValue: false,
  });

  // Fetch users when filters change
  useEffect(() => {
    fetchUsers();
  }, []); // Only fetch once on mount

  // Fetch creator users when allUsers change
  useEffect(() => {
    if (allUsers.length > 0) {
      fetchCreatorUsers();
    }
  }, [allUsers]);



  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      const users = await getAllUsers(false);
      
      setAllUsers(users);
    } catch (err) {
      console.error('Error fetching users:', err);
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCreatorUsers = async () => {
    try {
      const uniqueCreatorIds = [
        ...new Set(
          allUsers
            .map(u => u.createdBy)
            .filter(Boolean) as string[]
        )
      ];
      
      if (uniqueCreatorIds.length === 0) return;
      
      const creatorUsers = await getUsersByIds(uniqueCreatorIds);
      const userMap = creatorUsers.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>);
      
      setUserCache(userMap);
    } catch (err) {
      console.error('Error fetching creator users:', err);
      showToast('Failed to load creator information', 'error');
    }
  };

  const formatTimestamp = (timestamp: Timestamp): string => {
    if (!timestamp) return '-';
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date).replace(/,/g, '');
  };

  // The Users page is the management page for the isTestUser flag itself, so it
  // always shows every user regardless of Test Mode — Test Mode only hides test
  // users' derived data on other pages (generations, subscriptions, dashboard, etc.)
  const visibleUsers = allUsers;

  // Client-side filtering, sorting, and pagination
  const filteredAndSortedUsers = useMemo(() => {
    let result = [...visibleUsers];

    // Apply role filter
    if (roleFilter !== 'all') {
      result = result.filter(user => (user.role || 'user') === roleFilter);
    }
    
    // Apply provider filter
    if (providerFilter !== 'all') {
      if (providerFilter === 'apple') {
        result = result.filter(user => 
          user.provider === 'apple' || user.provider === 'ios'
        );
      } else {
        result = result.filter(user => user.provider === providerFilter);
      }
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
      const searchLower = searchQuery.toLowerCase();
      result = result.filter(
        (user) =>
          user.name.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortField) {
        case 'name':
        case 'email':
        case 'provider':
          aValue = (a[sortField] || '').toLowerCase();
          bValue = (b[sortField] || '').toLowerCase();
          const comparison = aValue.localeCompare(bValue);
          return sortOrder === 'asc' ? comparison : -comparison;
        
        case 'role':
          // Apply fallback for role (treat undefined as 'user')
          aValue = (a.role || 'user').toLowerCase();
          bValue = (b.role || 'user').toLowerCase();
          const roleComparison = aValue.localeCompare(bValue);
          return sortOrder === 'asc' ? roleComparison : -roleComparison;
        
        case 'createdAt':
        case 'lastLogin':
          aValue = a[sortField] instanceof Timestamp ? a[sortField].toMillis() : 0;
          bValue = b[sortField] instanceof Timestamp ? b[sortField].toMillis() : 0;
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
        
        default:
          return 0;
      }
    });
    
    return result;
  }, [visibleUsers, roleFilter, providerFilter, searchQuery, sortField, sortOrder]);

  // Return all filtered and sorted users (no pagination)
  const paginatedUsers = filteredAndSortedUsers;

  const handleAddUser = () => {
    router.push('/users/add');
  };

  const handleView = (user: User) => {
    router.push(`/users/view/${user.id}`);
  };

  const handleEdit = (user: User) => {
    router.push(`/users/edit/${user.id}`);
  };

  const handleDeleteClick = (user: User) => {
    setDeleteModal({
      isOpen: true,
      user,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.user || !currentUser) return;

    try {
      await softDeleteUser(deleteModal.user.id, currentUser.id);
      setDeleteModal({ isOpen: false, user: null });
      await fetchUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      showToast('Failed to delete user', 'error');
    }
  };

  const handleToggleTestUserClick = (user: User) => {
    setTestUserModal({
      isOpen: true,
      user,
      nextValue: !user.isTestUser,
    });
  };

  const handleToggleTestUserConfirm = async () => {
    const { user, nextValue } = testUserModal;
    if (!user) return;

    try {
      await updateUser(user.id, { isTestUser: nextValue });

      // Patch local state instead of refetching the whole user list
      setAllUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isTestUser: nextValue } : u))
      );

      // Keep Test Mode's cross-page test-user set in sync (lightweight query, not a full refetch)
      await refreshTestUserIds();

      showToast(
        nextValue ? `${user.name} marked as a test user` : `${user.name} is no longer a test user`,
        'success'
      );
    } catch (err) {
      console.error('Error toggling test user flag:', err);
      showToast('Failed to update test user status', 'error');
    } finally {
      setTestUserModal({ isOpen: false, user: null, nextValue: false });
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

  const clearFilters = () => {
    setSearchQuery('');
    setSortField('name');
    setSortOrder('asc');
    setRoleFilter('all');
    setProviderFilter('all');
  };

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      roleFilter !== 'all' ||
      providerFilter !== 'all'
    );
  }, [searchQuery, roleFilter, providerFilter]);

  return {
    // Data
    users: visibleUsers,
    paginatedUsers,
    userCache,
    
    // Loading states
    loading,
    
    // Filter states
    searchQuery,
    sortField,
    sortOrder,
    roleFilter,
    providerFilter,
    hasActiveFilters,
    
    // Columns
    columns,
    handleToggleColumn,
    handleResetColumns,
    
    // Actions
    setSearchQuery,
    setSortField,
    setSortOrder,
    setRoleFilter,
    setProviderFilter,
    handleSort,
    clearFilters,
    
    // CRUD operations
    handleAddUser,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    
    // Delete modal
    deleteModal,
    setDeleteModal,

    // Test user toggle + confirmation modal
    testUserModal,
    setTestUserModal,
    handleToggleTestUserClick,
    handleToggleTestUserConfirm,

    // Utilities
    formatTimestamp,
  };
}
