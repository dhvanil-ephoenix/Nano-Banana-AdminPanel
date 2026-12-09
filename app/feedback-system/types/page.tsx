'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useFeedbackTypesList } from '@/lib/hooks/useFeedbackTypesList';

import PageHeader from '@/components/feedback-system/types/list/PageHeader';
import SearchFilterBar from '@/components/feedback-system/types/list/SearchFilterBar';
import StatsCards from '@/components/feedback-system/types/list/StatsCards';
import TypesTable from '@/components/feedback-system/types/list/TypesTable';
import EmptyState from '@/components/feedback-system/types/list/EmptyState';

export default function FeedbackTypesPage() {
    const {
        types,
        isLoading,
        error,
        userCache,
        searchQuery, setSearchQuery,
        filterActive, setFilterActive,
        sortField, sortOrder, handleSort,
        deleteModalOpen, typeToDelete,
        openDeleteModal, closeDeleteModal,
        handleSoftDelete, isDeleting,
        handleToggleActive,
        formatTimestamp,
        totalCount,
        filteredCount,
    } = useFeedbackTypesList();

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        filterActive !== 'all';

    if (isLoading) {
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
                <Breadcrumbs items={[{ label: 'Feedback System' }, { label: 'Types' }]} />

                {/* Page Header */}
                <PageHeader totalTypes={totalCount} />

                {/* Error */}
                {error && (
                    <div className="px-4 py-3 bg-secondary/10 border border-secondary/20 text-secondary rounded-lg text-sm font-body">
                        {error}
                    </div>
                )}

                {/* Search and Filter Bar */}
                <SearchFilterBar
                    searchQuery={searchQuery}
                    filterActive={filterActive}
                    hasActiveFilters={hasActiveFilters}
                    totalCount={totalCount}
                    filteredCount={filteredCount}
                    onSearchChange={setSearchQuery}
                    onActiveChange={setFilterActive}
                    onClearFilters={() => {
                        setSearchQuery('');
                        setFilterActive('all');
                    }}
                />

                {/* Stats Cards */}
                <StatsCards types={types} />

                {/* Table */}
                {types.length > 0 && (
                    <TypesTable
                        types={types}
                        userCache={userCache}
                        sortField={sortField}
                        sortOrder={sortOrder}
                        onSort={handleSort}
                        onToggleActive={handleToggleActive}
                        onDelete={openDeleteModal}
                        formatTimestamp={formatTimestamp}
                    />
                )}

                {/* Empty – no search results */}
                {types.length === 0 && hasActiveFilters && (
                    <EmptyState
                        type="no-results"
                        onClearFilters={() => {
                            setSearchQuery('');
                            setFilterActive('all');
                        }}
                    />
                )}

                {/* Empty – no data */}
                {types.length === 0 && !hasActiveFilters && (
                    <EmptyState type="no-data" />
                )}

                {/* Delete Confirmation Modal */}
                <ConfirmModal
                    isOpen={deleteModalOpen}
                    onClose={closeDeleteModal}
                    onConfirm={handleSoftDelete}
                    title="Delete Type"
                    message={`Are you sure you want to delete "${typeToDelete?.name}"? It will be moved to trash.`}
                    confirmText={isDeleting ? 'Deleting...' : 'Delete'}
                    cancelText="Cancel"
                    type="danger"
                />
            </div>
        </AdminLayout>
    );
}
