import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { NotificationTemplate } from '@/lib/types/notification.types';
import { User } from '@/lib/types/user.types';
import {
  getActiveNotificationTemplates,
  deleteNotificationTemplate,
} from '@/lib/services/notification-template.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';
import { useAuth } from '@/lib/hooks/useAuth';

export type SortField = 'name' | 'type' | 'order' | 'createdAt' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

interface DeleteModalState {
  isOpen: boolean;
  template: NotificationTemplate | null;
  deleting: boolean;
}

interface UseTemplatesListReturn {
  // Data
  templates: NotificationTemplate[];
  filteredAndSortedTemplates: NotificationTemplate[];
  userCache: Record<string, User>;
  
  // Loading states
  loading: boolean;
  
  // Filter states
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  hasActiveFilters: boolean;
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  handleSort: (field: SortField) => void;
  clearFilters: () => void;
  
  // CRUD operations
  handleAddTemplate: () => void;
  handleViewTemplate: (templateId: string) => void;
  handleEditTemplate: (templateId: string) => void;
  handleDeleteTemplateClick: (template: NotificationTemplate) => void;
  handleDeleteConfirm: () => Promise<void>;
  
  // Delete modal
  deleteModal: DeleteModalState;
  setDeleteModal: (modal: DeleteModalState) => void;
  
  // Utilities
  formatTimestamp: (timestamp: any) => string | null;
}

export function useTemplatesList(): UseTemplatesListReturn {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuth();
  
  // Data states
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('order');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<DeleteModalState>({
    isOpen: false,
    template: null,
    deleting: false,
  });

  const setDeleteModal = (modal: DeleteModalState) => {
    setDeleteModalState(modal);
  };

  // Fetch initial data
  useEffect(() => {
    fetchTemplates();
  }, []);

  // Fetch all users when templates change
  useEffect(() => {
    if (templates.length > 0) {
      fetchAllUsers();
    }
  }, [templates]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await getActiveNotificationTemplates();
      setTemplates(data);
    } catch (err) {
      console.error('Error fetching templates:', err);
      showToast('Failed to load templates', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all unique users at once
  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...templates.map(t => t.createdBy),
          ...templates.map(t => t.updatedBy).filter(Boolean) as string[],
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

  // Navigation handlers
  const handleAddTemplate = () => {
    router.push('/templates/add');
  };

  const handleViewTemplate = (templateId: string) => {
    router.push(`/templates/${templateId}`);
  };

  const handleEditTemplate = (templateId: string) => {
    router.push(`/templates/${templateId}/edit`);
  };

  const handleDeleteTemplateClick = (template: NotificationTemplate) => {
    setDeleteModalState({
      isOpen: true,
      template,
      deleting: false,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalState.template || !user) return;

    try {
      setDeleteModalState(prev => ({ ...prev, deleting: true }));
      
      await deleteNotificationTemplate(deleteModalState.template.id, user.id);
      
      setDeleteModalState({
        isOpen: false,
        template: null,
        deleting: false,
      });
      
      await fetchTemplates();
      showToast('Template moved to trash', 'success');
    } catch (err) {
      console.error('Error deleting template:', err);
      showToast('Failed to delete template', 'error');
      setDeleteModalState(prev => ({ ...prev, deleting: false }));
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

  // Filter and Sort Templates
  const filteredAndSortedTemplates = useMemo(() => {
    let filtered = [...templates];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((template) => {
        return (
          template.name.toLowerCase().includes(query) ||
          template.type.toLowerCase().includes(query) ||
          template.description.toLowerCase().includes(query)
        );
      });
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
        case 'type':
          aValue = (a.type || '').toLowerCase();
          bValue = (b.type || '').toLowerCase();
          break;
        case 'order':
          aValue = a.order || 0;
          bValue = b.order || 0;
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
  }, [templates, searchQuery, sortField, sortOrder]);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSortField('order');
    setSortOrder('asc');
  };

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '';
  }, [searchQuery]);

  return {
    // Data
    templates,
    filteredAndSortedTemplates,
    userCache,
    
    // Loading states
    loading,
    
    // Filter states
    searchQuery,
    sortField,
    sortOrder,
    hasActiveFilters,
    
    // Actions
    setSearchQuery,
    setSortField,
    setSortOrder,
    handleSort,
    clearFilters,
    
    // CRUD operations
    handleAddTemplate,
    handleViewTemplate,
    handleEditTemplate,
    handleDeleteTemplateClick,
    handleDeleteConfirm,
    
    // Delete modal
    deleteModal: deleteModalState,
    setDeleteModal,
    
    // Utilities
    formatTimestamp,
  };
}
