'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { Icons } from '@/config/icons';
import { useTemplatesTrash } from '@/lib/hooks/useTemplatesTrash';
import { exportTemplates, ExportFormat } from '@/lib/utils/exportTemplates';

// Import trash components
import TrashPageHeader from '@/components/templates/trash/TrashPageHeader';
import TrashSearchFilterBar from '@/components/templates/trash/TrashSearchFilterBar';
import TrashStatsCards from '@/components/templates/trash/TrashStatsCards';
import TrashTable from '@/components/templates/trash/TrashTable';
import TrashEmptyState from '@/components/templates/trash/TrashEmptyState';
import { NotificationTemplate } from '@/lib/types/notification.types';

export default function TemplatesTrashPage() {
  const router = useRouter();

  const {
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
  } = useTemplatesTrash();

  // Handle view
  const handleView = (template: NotificationTemplate) => {
    router.push(`/templates/${template.id}?from=trash`);
  };

  // Handle export
  const handleExport = (format: ExportFormat) => {
    exportTemplates(format, {
      templates: deletedTemplates,
      userCache,
      formatTimestamp,
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Templates', href: '/templates' },
            { label: 'Trash' },
          ]}
        />

        {/* Page Header */}
        <TrashPageHeader 
          totalTemplates={filteredAndSortedTemplates.length}
          onExport={handleExport} 
        />

        {/* Search and Filter Bar */}
        <TrashSearchFilterBar
          searchQuery={searchQuery}
          hasActiveFilters={hasActiveFilters}
          totalTemplates={deletedTemplates.length}
          filteredCount={filteredAndSortedTemplates.length}
          onSearchChange={setSearchQuery}
          onClearFilters={clearFilters}
        />

        {/* Stats Cards */}
        <TrashStatsCards templates={deletedTemplates} />

        {/* Templates Table */}
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          {filteredAndSortedTemplates.length > 0 ? (
            <TrashTable
              templates={filteredAndSortedTemplates}
              userCache={userCache}
              sortField={sortField}
              sortOrder={sortOrder}
              formatTimestamp={formatTimestamp}
              onSort={handleSort}
              onView={handleView}
              onRestore={handleRestoreClick}
              onPermanentDelete={handlePermanentDeleteClick}
            />
          ) : (
            <TrashEmptyState
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          )}
        </div>
      </div>

      {/* Restore Confirmation Modal */}
      <ConfirmModal
        isOpen={restoreModal.isOpen}
        onClose={() => setRestoreModal({ isOpen: false, template: null })}
        onConfirm={handleRestoreConfirm}
        title="Restore Template"
        message={`Are you sure you want to restore "${restoreModal.template?.name}"? This template will be moved back to the active templates list.`}
        confirmText="Restore"
        type="warning"
      />

      {/* Permanent Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={permanentDeleteModal.isOpen}
        onClose={() => setPermanentDeleteModal({ isOpen: false, template: null, deleting: false })}
        onConfirm={handlePermanentDeleteConfirm}
        title="Permanently Delete Template"
        message={`Are you sure you want to permanently delete "${permanentDeleteModal.template?.name}"? This action cannot be undone.`}
        confirmText="Permanently Delete"
        type="danger"
      />
    </AdminLayout>
  );
}
