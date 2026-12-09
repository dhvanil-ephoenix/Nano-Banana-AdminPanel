'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useOfferPlansList } from '@/lib/hooks/useOfferPlansList';
import OfferPlansTable from '@/components/offer-plan/list/OfferPlansTable';
import PageHeader from '@/components/offer-plan/list/PageHeader';
import StatsCards from '@/components/offer-plan/list/StatsCards';
import ConfirmModal from '@/components/ConfirmModal';
import { exportOfferPlans, ExportFormat } from '@/lib/utils/exportOfferPlans';

export default function OfferPlansPage() {
  const {
    plans,
    filteredPlans,
    userCache,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    clearFilters,
    handleAddPlan,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    deleteModal,
    setDeleteModal,
    fetchUserName,
  } = useOfferPlansList() as any;

  const formatTimestamp = (timestamp: any): string | null => {
    if (!timestamp) return null;
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date).replace(/,/g, '');
    } catch (error) {
      return null;
    }
  };

  const handleExport = async (format: ExportFormat) => {
    await exportOfferPlans(format, {
      plans: filteredPlans,
      fetchUserName,
      formatTimestamp,
    });
  };

  const hasActiveFilters = Boolean(searchQuery.trim() || statusFilter !== 'all');

  return (
    <AdminLayout>
      <div className="w-full">
        <Breadcrumbs items={[{ label: 'Offer Plans' }]} />

        <PageHeader 
          onAdd={handleAddPlan} 
          onExport={handleExport}
          totalPlans={filteredPlans.length}
        />

        <StatsCards plans={plans} />

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
          </div>
        ) : (
          <OfferPlansTable
            plans={filteredPlans}
            userCache={userCache}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
            formatTimestamp={formatTimestamp}
          />
        )}

        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, plan: null })}
          onConfirm={handleDeleteConfirm}
          title="Delete Offer Plan"
          message={`Are you sure you want to delete the offer plan "${deleteModal.plan?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          type="danger"
        />
      </div>
    </AdminLayout>
  );
}
