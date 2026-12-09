'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useFeedbackTypesTrash } from '@/lib/hooks/useFeedbackTypesTrash';
import { useRouter } from 'next/navigation';

// Import trash components
import TrashPageHeader from '@/components/feedback-system/types/trash/TrashPageHeader';
import TrashSearchFilterBar from '@/components/feedback-system/types/trash/TrashSearchFilterBar';
import TrashStatsCards from '@/components/feedback-system/types/trash/TrashStatsCards';
import TrashTable from '@/components/feedback-system/types/trash/TrashTable';
import TrashEmptyState from '@/components/feedback-system/types/trash/TrashEmptyState';

export default function FeedbackTypesTrashPage() {
    const router = useRouter();
    const {
        // Data
        types,
        isLoading,
        isProcessing,
        userCache,
        totalCount,
        filteredCount,

        // Filter states
        searchQuery,
        hasActiveFilters,

        // Sorting
        sortField,
        sortOrder,

        handleSort,
        clearFilters,
        setSearchQuery,

        // Handlers
        handleRestoreClick,
        handleRestoreConfirm,
        handlePermanentDelete,
        handleToggleActive,
        formatTimestamp,

        // Modals
        restoreModal,
        setRestoreModal,
        deleteModal,
        closeDeleteModal,
        openDeleteModal,
    } = useFeedbackTypesTrash();

    // Handle export (simulated)
    const handleExport = (format: 'csv' | 'json') => {
        console.log(`Exporting trash as ${format}...`, types);
    };

    const handleView = (type: any) => {
        router.push(`/feedback-system/types/view/${type.id}`);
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
                        { label: 'Types Library', href: '/feedback-system/types' },
                        { label: 'Trash' },
                    ]}
                />

                {/* Page Header */}
                <TrashPageHeader totalTypes={filteredCount} onExport={handleExport} />

                {/* Search and Filter Bar */}
                <TrashSearchFilterBar
                    searchQuery={searchQuery}
                    hasActiveFilters={hasActiveFilters}
                    totalTypes={totalCount}
                    filteredCount={filteredCount}
                    onSearchChange={setSearchQuery}
                    onClearFilters={clearFilters}
                />

                {/* Stats Cards */}
                <TrashStatsCards types={types} />

                {/* Data Table */}
                {filteredCount > 0 ? (
                    <TrashTable
                        types={types}
                        userCache={userCache}
                        sortField={sortField}
                        sortOrder={sortOrder}
                        formatTimestamp={formatTimestamp}
                        onSort={handleSort}
                        onView={handleView}
                        onRestore={handleRestoreClick}
                        onPermanentDelete={openDeleteModal}
                        onToggleActive={handleToggleActive}
                    />
                ) : (
                    <TrashEmptyState
                        hasActiveFilters={hasActiveFilters}
                        onClearFilters={clearFilters}
                    />
                )}
            </div>

            {/* Restore Confirmation Modal */}
            <ConfirmModal
                isOpen={restoreModal.isOpen}
                onClose={() => setRestoreModal({ isOpen: false, type: null })}
                onConfirm={handleRestoreConfirm}
                title="Restore Feedback Type"
                message={`Are you sure you want to restore "${restoreModal.type?.name}"? It will be moved back to the active configuration library.`}
                confirmText="Restore Configuration"
                type="warning"
                isLoading={isProcessing}
            />

            {/* Permanent Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModal.isOpen}
                onClose={closeDeleteModal}
                onConfirm={handlePermanentDelete}
                title="Permanently Delete Type"
                message={`This will permanently delete "${deleteModal.type?.name}". This action cannot be undone and will erase all associated configuration data.`}
                confirmText="Permanently Delete"
                cancelText="Cancel"
                type="danger"
                isLoading={isProcessing}
            />
        </AdminLayout>
    );
}
