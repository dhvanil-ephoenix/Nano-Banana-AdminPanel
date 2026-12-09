'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useTryPromptHistoryList } from '@/lib/hooks/useTryPromptHistoryList';

import PageHeader from '@/components/try-prompt-history/list/PageHeader';
import SearchFilterBar from '@/components/try-prompt-history/list/SearchFilterBar';
import StatsCards from '@/components/try-prompt-history/list/StatsCards';
import HistoryTable from '@/components/try-prompt-history/list/HistoryTable';
import EmptyState from '@/components/try-prompt-history/list/EmptyState';
import ErrorMessage from '@/components/try-prompt-history/list/ErrorMessage';
import LoadMoreButton from '@/components/shared/LoadMoreButton';

export default function TryPromptHistoryPage() {
  const {
    generations,
    filteredAndSortedGenerations,
    stats,

    loading,
    loadingMore,
    error,
    hasMore,

    searchQuery,
    sortField,
    sortOrder,
    statusFilter,
    sourceFilter,
    hasActiveFilters,

    setSearchQuery,
    setStatusFilter,
    setSourceFilter,
    handleSort,
    clearFilters,
    loadMore,

    handleView,
    handleDeleteClick,
    handleDeleteConfirm,

    deleteModal,
    setDeleteModal,

    formatTimestamp,
    getStatusColor,
    getStatusBadge,
  } = useTryPromptHistoryList();

  if (loading && generations.length === 0) {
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
        <Breadcrumbs items={[{ label: 'Try Prompt History' }]} />

        {/* Page Header */}
        <PageHeader />

        {/* Search and Filter Bar */}
        <SearchFilterBar
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          sourceFilter={sourceFilter}
          hasActiveFilters={hasActiveFilters}
          totalGenerations={stats.total}
          filteredCount={filteredAndSortedGenerations.length}
          onSearchChange={setSearchQuery}
          onStatusChange={setStatusFilter}
          onSourceChange={setSourceFilter}
          onClearFilters={clearFilters}
        />

        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Error Message */}
        <ErrorMessage message={error} />

        {/* History Table - Only show if there are results */}
        {filteredAndSortedGenerations.length > 0 && (
          <div className="space-y-4">
            <HistoryTable
              generations={filteredAndSortedGenerations}
              sortField={sortField}
              sortOrder={sortOrder}
              formatTimestamp={formatTimestamp}
              getStatusColor={getStatusColor}
              getStatusBadge={getStatusBadge}
              onSort={handleSort}
              onView={handleView}
              onDelete={handleDeleteClick}
            />

            {hasMore && (
              <div className="flex justify-center pt-4">
                <LoadMoreButton onClick={loadMore} loading={loadingMore} />
              </div>
            )}
          </div>
        )}

        {/* No Results Message - Show when filters are active but no matches */}
        {filteredAndSortedGenerations.length === 0 && generations.length > 0 && (
          <EmptyState type="no-results" onClearFilters={clearFilters} />
        )}

        {/* No Data Message - Show when database is truly empty */}
        {generations.length === 0 && !loading && (
          <EmptyState type="no-data" />
        )}

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, generation: null })}
          onConfirm={handleDeleteConfirm}
          title="Delete History Record"
          message="Are you sure you want to delete this try-prompt history record? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
        />
      </div>
    </AdminLayout>
  );
}
