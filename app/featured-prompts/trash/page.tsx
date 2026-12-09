'use client';

import { useFeaturedPromptsTrash } from '@/lib/hooks/useFeaturedPromptsTrash';
import TrashTable from '@/components/featured-prompts/trash/TrashTable';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import TrashPageHeader from '@/components/featured-prompts/trash/TrashPageHeader';
import TrashSearchFilterBar from '@/components/featured-prompts/trash/TrashSearchFilterBar';
import TrashStatsCards from '@/components/featured-prompts/trash/TrashStatsCards';
import TrashEmptyState from '@/components/featured-prompts/trash/TrashEmptyState';
import ConfirmModal from '@/components/ConfirmModal';
import { Icons } from '@/config/icons';
import { useRouter } from 'next/navigation';

export default function FeaturedPromptsTrashPage() {
  const router = useRouter();
  const {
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
  } = useFeaturedPromptsTrash();

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Icons.x className="text-red-500" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-primary mb-2">Error</h2>
          <p className="text-secondary mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </AdminLayout>
    );
  }

  const showEmptyState = deletedPrompts.length === 0;
  const showNoResults = deletedPrompts.length > 0 && filteredAndSortedPrompts.length === 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs 
          items={[
            { label: 'Featured Prompts', href: '/featured-prompts' },
            { label: 'Trash' }
          ]} 
        />

        <div className="mb-6">
          <button
            onClick={() => router.push('/featured-prompts')}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Featured Prompts</span>
          </button>
          <TrashPageHeader totalPrompts={deletedPrompts.length} />
        </div>

        {!showEmptyState && (
          <>
            <TrashStatsCards prompts={deletedPrompts} />

            <TrashSearchFilterBar
              searchQuery={searchQuery}
              hasActiveFilters={hasActiveFilters}
              totalPrompts={deletedPrompts.length}
              filteredCount={filteredAndSortedPrompts.length}
              onSearchChange={setSearchQuery}
              onClearFilters={clearFilters}
            />

            {showNoResults ? (
              <TrashEmptyState 
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters} 
              />
            ) : (
              <TrashTable
                prompts={filteredAndSortedPrompts}
                userCache={userCache}
                sortField={sortField}
                sortOrder={sortOrder}
                formatTimestamp={formatTimestamp}
                onSort={handleSort}
                onView={handleView}
                onRestore={handleRestoreClick}
                onPermanentDelete={handlePermanentDeleteClick}
              />
            )}
          </>
        )}

        {showEmptyState && (
          <TrashEmptyState 
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters} 
          />
        )}
      </div>

      <ConfirmModal
        isOpen={restoreModal.isOpen}
        onClose={() => setRestoreModal({ isOpen: false, prompt: null })}
        onConfirm={handleRestoreConfirm}
        title="Restore Featured Prompt"
        message={`Are you sure you want to restore the featured prompt "${restoreModal.prompt?.title}"? It will be moved back to the active featured prompts list.`}
        confirmText="Restore"
        cancelText="Cancel"
        type="warning"
      />

      <ConfirmModal
        isOpen={permanentDeleteModal.isOpen}
        onClose={() => setPermanentDeleteModal({ isOpen: false, prompt: null })}
        onConfirm={handlePermanentDeleteConfirm}
        title="Permanently Delete Featured Prompt"
        message={`Are you sure you want to permanently delete "${permanentDeleteModal.prompt?.title}"? This action cannot be undone and will permanently remove all associated data and images.`}
        confirmText="Permanently Delete"
        cancelText="Cancel"
        type="danger"
      />
    </AdminLayout>
  );
}
