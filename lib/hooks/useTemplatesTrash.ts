import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { NotificationTemplate } from '@/lib/types/notification.types';
import { User } from '@/lib/types/user.types';
import {
  getDeletedNotificationTemplates,
  restoreNotificationTemplate,
  permanentlyDeleteNotificationTemplate,
} from '@/lib/services/notification-template.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { useToast } from '@/components/shared/Toast';

export type SortField = 'name' | 'type' | 'order' | 'deletedAt';
export type SortOrder = 'asc' | 'desc';

interface UseTemplatesTrashReturn {
  // Data
  deletedTemplates: NotificationTemplate[];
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
  handleSort: (field: SortField) => void;
  clearFilters: () => void;
  
  // CRUD operations
  handleRestoreClick: (template: NotificationTemplate) => void;
  handleRestoreConfirm: () => Promise<void>;
  handlePermanentDeleteClick: (template: NotificationTemplate) => void;
  handlePermanentDeleteConfirm: () => Promise<void>;
  
  // Modals
  restoreModal: {
    isOpen: boolean;
    template: NotificationTemplate | null;
  };
  permanentDeleteModal: {
    isOpen: boolean;
    template: NotificationTemplate | null;
    deleting: boolean;
  };
  setRestoreModal: (modal: { isOpen: boolean; template: NotificationTemplate | null }) => void;
  setPermanentDeleteModal: (modal: { isOpen: boolean; template: NotificationTemplate | null; deleting: boolean }) => void;
  
  // Utilities
  formatTimestamp: (timestamp: any) => string | null;
}

export function useTemplatesTrash(): UseTemplatesTrashReturn {
  const router = useRouter();
  const { showToast } = useToast();
  
  // Data states
  const [deletedTemplates, setDeletedTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('deletedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  
  // Modal states
  const [restoreModal, setRestoreModal] = useState<{
    isOpen: boolean;
    template: NotificationTemplate | null;
  }>({
    isOpen: false,
    template: null,
  });
  
  const [permanentDeleteModal, setPermanentDeleteModal] = useState<{
    isOpen: boolean;
    template: NotificationTemplate | null;
    deleting: boolean;
  }>({
    isOpen: false,
    template: null,
    deleting: false,
  });

  // Fetch initial data
  useEffect(() => {
    fetchData();
  }, []);

  // Fetch all users when templates change
  useEffect(() => {
    if (deletedTemplates.length > 0) {
      fetchAllUsers();
    }
  }, [deletedTemplates]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const templatesData = await getDeletedNotificationTemplates();
      setDeletedTemplates(templatesData);
    } catch (err) {
      console.error('Error fetching deleted templates:', err);
      showToast('Failed to load deleted templates', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all unique users at once
  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set([
          ...deletedTemplates.map(t => t.createdBy),
          ...deletedTemplates.map(t => t.updatedBy).filter(Boolean) as string[],
          ...deletedTemplates.map(t => t.deletedBy).filter(Boolean) as string[],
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

  const handleRestoreClick = (template: NotificationTemplate) => {
    setRestoreModal({
      isOpen: true,
      template,
    });
  };

  const handleRestoreConfirm = async () => {
    if (!restoreModal.template) return;

    try {
      await restoreNotificationTemplate(restoreModal.template.id);
      setRestoreModal({ isOpen: false, template: null });
      await fetchData();
      showToast('Template restored successfully', 'success');
    } catch (err) {
      console.error('Error restoring template:', err);
      showToast('Failed to restore template', 'error');
    }
  };

  const handlePermanentDeleteClick = (template: NotificationTemplate) => {
    setPermanentDeleteModal({
      isOpen: true,
      template,
      deleting: false,
    });
  };

  const handlePermanentDeleteConfirm = async () => {
    if (!permanentDeleteModal.template) return;

    try {
      setPermanentDeleteModal(prev => ({ ...prev, deleting: true }));
      
      await permanentlyDeleteNotificationTemplate(permanentDeleteModal.template.id);
      setPermanentDeleteModal({ isOpen: false, template: null, deleting: false });
      await fetchData();
      showToast('Template permanently deleted', 'success');
    } catch (err) {
      console.error('Error permanently deleting template:', err);
      showToast('Failed to permanently delete template', 'error');
      setPermanentDeleteModal(prev => ({ ...prev, deleting: false }));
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
    let filtered = [...deletedTemplates];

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
  }, [deletedTemplates, searchQuery, sortField, sortOrder]);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSortField('deletedAt');
    setSortOrder('desc');
  };

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '';
  }, [searchQuery]);

  return {
    // Data
    deletedTemplates,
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
    handleSort,
    clearFilters,
    
    // CRUD operations
    handleRestoreClick,
    handleRestoreConfirm,
    handlePermanentDeleteClick,
    handlePermanentDeleteConfirm,
    
    // Modals
    restoreModal,
    permanentDeleteModal,
    setRestoreModal,
    setPermanentDeleteModal,
    
    // Utilities
    formatTimestamp,
  };
}
