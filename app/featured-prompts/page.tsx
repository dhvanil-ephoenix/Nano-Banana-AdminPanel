'use client';

import { useFeaturedPromptsList } from '@/lib/hooks/useFeaturedPromptsList';
import FeaturedPromptsTable from '@/components/featured-prompts/list/FeaturedPromptsTable';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import PageHeader from '@/components/featured-prompts/list/PageHeader';
import SearchFilterBar from '@/components/featured-prompts/list/SearchFilterBar';
import StatsCards from '@/components/featured-prompts/list/StatsCards';
import EmptyState from '@/components/featured-prompts/list/EmptyState';
import ConfirmModal from '@/components/ConfirmModal';
import { useRouter } from 'next/navigation';
import { getImageUrl } from '@/lib/utils/image.utils';

export default function FeaturedPromptsPage() {
  const router = useRouter();
  const {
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
  } = useFeaturedPromptsList();

  const handleTryPrompt = (prompt: any) => {
    sessionStorage.setItem('tryPromptFormData', JSON.stringify({
      id: prompt.id,
      source: 'featured-prompt',
      prompt: prompt.prompt,
      imageUrl: getImageUrl(prompt.image),
      title: prompt.title,
      tags: prompt.tags,
      imageRequirement: prompt.imageRequirement,

      preferredModel: prompt.preferredModel,
      customFields: prompt.customFields,
      metadata: prompt.metadata ? JSON.stringify(prompt.metadata) : '',
    }));
    router.push('/prompts/try-prompt');
  };

  const handleViewTrash = () => {
    router.push('/featured-prompts/trash');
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

  const showEmptyState = prompts.length === 0;
  const showNoResults = prompts.length > 0 && filteredAndSortedPrompts.length === 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'Featured Prompts' }]} />

        {/* Page Header */}
        <PageHeader
          onAddPrompt={handleAddPrompt}
          onViewTrash={handleViewTrash}
          totalPrompts={prompts.length}
        />

        {/* Search and Filter Bar */}
        <SearchFilterBar
          searchQuery={searchQuery}

          hasActiveFilters={hasActiveFilters}
          totalPrompts={prompts.length}
          filteredCount={filteredAndSortedPrompts.length}
          onSearchChange={setSearchQuery} 

          onClearFilters={clearFilters}
          columns={columns}
          onToggleColumn={handleToggleColumn}
          onResetColumns={handleResetColumns}
        />

        {/* Stats Cards */}
        <StatsCards prompts={prompts} />

        {/* Prompts Table - Only show if there are results */}
        {filteredAndSortedPrompts.length > 0 && (
          <FeaturedPromptsTable
            prompts={filteredAndSortedPrompts}
            userCache={userCache}
            categoryCache={categoryCache}
            sortField={sortField}
            sortOrder={sortOrder}
            formatTimestamp={formatTimestamp}
            onSort={handleSort}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
            onToggleActive={handleToggleActive}
            onTryPrompt={handleTryPrompt}
            columns={columns}
          />
        )}

        {/* No Results Message - Show when filters are active but no matches */}
        {filteredAndSortedPrompts.length === 0 && prompts.length > 0 && (
          <EmptyState type="no-results" onClearFilters={clearFilters} />
        )}

        {/* No Data Message - Show when database is truly empty */}
        {prompts.length === 0 && (
          <EmptyState type="no-data" onAddPrompt={handleAddPrompt} />
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Delete Featured Prompt"
        message={`Are you sure you want to delete "${deleteModal.prompt?.title}"? It will be moved to the trash.`}
        onClose={() => setDeleteModal({ isOpen: false, prompt: null })}
        onConfirm={handleDeleteConfirm}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </AdminLayout>
  );
}
