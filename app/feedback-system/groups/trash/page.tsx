'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useFeedbackGroupsTrash } from '@/lib/hooks/useFeedbackGroupsTrash';
import { exportFeedbackGroups, ExportFormat } from '@/lib/utils/exportFeedbackGroups';

// Import modular components
import TrashPageHeader from '@/components/feedback-system/groups/trash/TrashPageHeader';
import TrashSearchFilterBar from '@/components/feedback-system/groups/trash/TrashSearchFilterBar';
import TrashStatsCards from '@/components/feedback-system/groups/trash/TrashStatsCards';
import TrashTable from '@/components/feedback-system/groups/trash/TrashTable';
import TrashEmptyState from '@/components/feedback-system/groups/trash/TrashEmptyState';

export default function FeedbackGroupsTrashPage() {
    const {
        groups,
        isLoading,
        userCache,
        searchQuery,
        setSearchQuery,
        debouncedSearchQuery,
        sortField,
        sortOrder,
        handleSort,
        clearFilters,
        hasActiveFilters,
        deleteModalOpen,
        groupToDelete,
        openDeleteModal,
        closeDeleteModal,
        restoreModalOpen,
        groupToRestore,
        openRestoreModal,
        closeRestoreModal,
        handleRestore,
        handlePermanentDelete,
        isProcessing,
        totalCount,
        filteredCount,
        formatTimestamp,
    } = useFeedbackGroupsTrash();

    // Handle export
    const handleExport = (format: ExportFormat) => {
        exportFeedbackGroups(format, {
            groups,
            formatTimestamp,
        });
    };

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
                <Breadcrumbs
                    items={[
                        { label: 'Feedback System' },
                        { label: 'Groups', href: '/feedback-system/groups' },
                        { label: 'Trash' },
                    ]}
                />

                {/* Page Header */}
                <TrashPageHeader
                    totalGroups={filteredCount}
                    onExport={handleExport}
                />

                {/* Search and Filter Bar */}
                <TrashSearchFilterBar
                    searchQuery={searchQuery}
                    debouncedSearchQuery={debouncedSearchQuery}
                    hasActiveFilters={hasActiveFilters}
                    totalGroups={totalCount}
                    filteredCount={filteredCount}
                    onSearchChange={setSearchQuery}
                    onClearFilters={clearFilters}
                />

                {/* Stats Cards */}
                <TrashStatsCards groups={groups} />

                {/* Groups Table */}
                {groups.length > 0 && (
                    <TrashTable
                        groups={groups}
                        userCache={userCache}
                        sortField={sortField}
                        sortOrder={sortOrder}
                        formatTimestamp={formatTimestamp}
                        onSort={handleSort}
                        onRestore={openRestoreModal}
                        onPermanentDelete={openDeleteModal}
                    />
                )}

                {/* Empty State */}
                {groups.length === 0 && (
                    <TrashEmptyState
                        hasActiveFilters={hasActiveFilters}
                        onClearFilters={clearFilters}
                    />
                )}
            </div>

            {/* Restore Confirmation Modal */}
            <ConfirmModal
                isOpen={restoreModalOpen}
                onClose={closeRestoreModal}
                onConfirm={handleRestore}
                title="Restore Feedback Group"
                message={`Are you sure you want to restore "${groupToRestore?.name}"? It will be move back to the active groups list.`}
                confirmText="Restore Group"
                cancelText="Cancel"
                type="info"
                isLoading={isProcessing}
            />

            {/* Permanent Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={closeDeleteModal}
                onConfirm={handlePermanentDelete}
                title="Permanently Delete Group"
                message={`Are you sure you want to permanently delete "${groupToDelete?.name}"? This action cannot be undone and all group data will be lost forever.`}
                confirmText="Permanently Delete"
                cancelText="Cancel"
                type="danger"
                isLoading={isProcessing}
            />
        </AdminLayout>
    );
}
