'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useFeedbackGroupsList } from '@/lib/hooks/useFeedbackGroupsList';

import PageHeader from '@/components/feedback-system/groups/list/PageHeader';
import SearchFilterBar from '@/components/feedback-system/groups/list/SearchFilterBar';
import StatsCards from '@/components/feedback-system/groups/list/StatsCards';
import GroupsTable from '@/components/feedback-system/groups/list/GroupsTable';
import EmptyState from '@/components/feedback-system/groups/list/EmptyState';

export default function FeedbackGroupsPage() {
    const {
        groups,
        isLoading,
        error,
        searchQuery, setSearchQuery,
        filterActive, setFilterActive,
        sortField, sortOrder, handleSort,
        deleteModalOpen, groupToDelete,
        openDeleteModal, closeDeleteModal,
        handleSoftDelete, isDeleting,
        handleToggleActive,
        userCache,
        formatTimestamp,
        totalCount,
        filteredCount,
    } = useFeedbackGroupsList();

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
                <Breadcrumbs items={[{ label: 'Feedback System' }, { label: 'Groups' }]} />

                {/* Page Header */}
                <PageHeader totalGroups={totalCount} />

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
                <StatsCards groups={groups} />

                {/* Table */}
                {groups.length > 0 && (
                    <GroupsTable
                        groups={groups}
                        userCache={userCache}
                        formatTimestamp={formatTimestamp}
                        sortField={sortField}
                        sortOrder={sortOrder}
                        onSort={handleSort}
                        onToggleActive={handleToggleActive}
                        onDelete={openDeleteModal}
                    />
                )}

                {/* Empty – no search results */}
                {groups.length === 0 && hasActiveFilters && (
                    <EmptyState
                        type="no-results"
                        onClearFilters={() => {
                            setSearchQuery('');
                            setFilterActive('all');
                        }}
                    />
                )}

                {/* Empty – no data */}
                {groups.length === 0 && !hasActiveFilters && (
                    <EmptyState type="no-data" />
                )}

                {/* Delete Confirmation Modal */}
                <ConfirmModal
                    isOpen={deleteModalOpen}
                    onClose={closeDeleteModal}
                    onConfirm={handleSoftDelete}
                    title="Delete Group"
                    message={`Are you sure you want to delete "${groupToDelete?.name}"? It will be moved to trash.`}
                    confirmText={isDeleting ? 'Deleting...' : 'Delete'}
                    cancelText="Cancel"
                    type="danger"
                />
            </div>
        </AdminLayout>
    );
}
