'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useUserTopupsList } from '@/lib/hooks/useUserTopupsList';

import PageHeader from '@/components/user-topup/list/PageHeader';
import SearchFilterBar from '@/components/user-topup/list/SearchFilterBar';
import StatsCards from '@/components/user-topup/list/StatsCards';
import TopupsTable from '@/components/user-topup/list/TopupsTable';
import EmptyState from '@/components/user-topup/list/EmptyState';
import ErrorMessage from '@/components/user-topup/list/ErrorMessage';

export default function UserTopupsPage() {
  const {
    topups,
    plans,
    filteredAndSortedTopups,
    loading,
    error,
    searchQuery,
    sortField,
    sortOrder,
    planFilter,
    statusFilter,
    paymentMethodFilter,
    hasActiveFilters,
    setSearchQuery,
    setPlanFilter,
    setStatusFilter,
    setPaymentMethodFilter,
    handleSort,
    clearFilters,
    handleDeleteClick,
    handleDeleteConfirm,
    handleToggleActive,
    deleteModal,
    setDeleteModal,
    getUserName,
    getPlanName,
    formatTimestamp,
  } = useUserTopupsList();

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
        <Breadcrumbs items={[{ label: 'User Topups' }]} />

        {/* Page Header */}
        <PageHeader
          onExport={() => {}}
          totalTopups={filteredAndSortedTopups.length}
        />

        {/* Search and Filter Bar */}
        <SearchFilterBar
          searchQuery={searchQuery}
          planFilter={planFilter}
          statusFilter={statusFilter}
          paymentMethodFilter={paymentMethodFilter}
          plans={plans}
          hasActiveFilters={hasActiveFilters}
          totalTopups={topups.length}
          filteredCount={filteredAndSortedTopups.length}
          onSearchChange={setSearchQuery}
          onPlanChange={setPlanFilter}
          onStatusChange={setStatusFilter}
          onPaymentMethodChange={setPaymentMethodFilter}
          onClearFilters={clearFilters}
        />

        {/* Stats Cards */}
        <StatsCards topups={topups} />

        {/* Error Message */}
        <ErrorMessage message={error} />

        {/* Topups Table - Only show if there are results */}
        {filteredAndSortedTopups.length > 0 && (
          <TopupsTable
            topups={filteredAndSortedTopups}
            sortField={sortField}
            sortOrder={sortOrder}
            getUserName={getUserName}
            getPlanName={getPlanName}
            formatTimestamp={formatTimestamp}
            onSort={handleSort}
            onDelete={handleDeleteClick}
            onToggleActive={handleToggleActive}
          />
        )}

        {/* No Results Message */}
        {filteredAndSortedTopups.length === 0 && topups.length > 0 && (
          <EmptyState type="no-results" onClearFilters={clearFilters} />
        )}

        {/* No Data Message */}
        {topups.length === 0 && <EmptyState type="no-data" />}

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, topup: null })}
          onConfirm={handleDeleteConfirm}
          title="Delete User Topup"
          message="Are you sure you want to delete this topup purchase? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
        />
      </div>
    </AdminLayout>
  );
}
