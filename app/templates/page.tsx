'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useTemplatesList } from '@/lib/hooks/useTemplatesList';
import { exportTemplates, ExportFormat } from '@/lib/utils/exportTemplates';

// Import list components
import PageHeader from '@/components/templates/list/PageHeader';
import SearchFilterBar from '@/components/templates/list/SearchFilterBar';
import StatsCards from '@/components/templates/list/StatsCards';
import TemplatesTable from '@/components/templates/list/TemplatesTable';
import EmptyState from '@/components/templates/list/EmptyState';
import { useRouter } from 'next/navigation';

export default function TemplatesPage() {
  const router = useRouter();
  
  const {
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
    handleSort,
    clearFilters,
    
    // CRUD operations
    handleAddTemplate,
    handleViewTemplate,
    handleEditTemplate,
    handleDeleteTemplateClick,
    handleDeleteConfirm,
    
    // Delete modal
    deleteModal,
    setDeleteModal,
    
    // Utilities
    formatTimestamp,
  } = useTemplatesList();

  // Handle export
  const handleExport = (format: ExportFormat) => {
    exportTemplates(format, {
      templates: filteredAndSortedTemplates,
      userCache,
      formatTimestamp,
    });
  };

  // Handle view trash
  const handleViewTrash = () => {
    router.push('/templates/trash');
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
        <Breadcrumbs items={[{ label: 'Templates' }]} />

        {/* Page Header */}
        <PageHeader 
          onAddTemplate={handleAddTemplate} 
          onExport={handleExport} 
          onViewTrash={handleViewTrash}
          totalTemplates={filteredAndSortedTemplates.length} 
        />

        {/* Search and Filter Bar */}
        <SearchFilterBar
          searchQuery={searchQuery}
          hasActiveFilters={hasActiveFilters}
          totalTemplates={templates.length}
          filteredCount={filteredAndSortedTemplates.length}
          onSearchChange={setSearchQuery}
          onClearFilters={clearFilters}
        />

        {/* Stats Cards */}
        <StatsCards templates={templates} />

        {/* Templates Table - Only show if there are results */}
        {filteredAndSortedTemplates.length > 0 && (
          <TemplatesTable
            templates={filteredAndSortedTemplates}
            userCache={userCache}
            sortField={sortField}
            sortOrder={sortOrder}
            formatTimestamp={formatTimestamp}
            onSort={handleSort}
            onView={handleViewTemplate}
            onEdit={handleEditTemplate}
            onDelete={handleDeleteTemplateClick}
          />
        )}

        {/* No Results Message - Show when filters are active but no matches */}
        {filteredAndSortedTemplates.length === 0 && templates.length > 0 && (
          <EmptyState type="no-results" onClearFilters={clearFilters} />
        )}

        {/* No Data Message - Show when database is truly empty */}
        {templates.length === 0 && (
          <EmptyState type="no-data" onAddTemplate={handleAddTemplate} />
        )}

        {/* Template Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() =>
            setDeleteModal({
              isOpen: false,
              template: null,
              deleting: false,
            })
          }
          onConfirm={handleDeleteConfirm}
          title="Delete Template"
          message={`Are you sure you want to delete "${deleteModal.template?.name}"? This will move the template to trash.`}
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
          isLoading={deleteModal.deleting}
        />
      </div>
    </AdminLayout>
  );
}
