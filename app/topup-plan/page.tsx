'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useTopupPlansList } from '@/lib/hooks/useTopupPlansList';
import { exportTopupPlans, ExportFormat } from '@/lib/utils/exportTopupPlans';

import PageHeader from '@/components/topup-plan/list/PageHeader';
import StatsCards from '@/components/topup-plan/list/StatsCards';
import PlansTable from '@/components/topup-plan/list/PlansTable';
import ErrorMessage from '@/components/topup-plan/list/ErrorMessage';

export default function TopupPlansPage() {
  const {
    plans,
    loading,
    error,
    handleAddPlan,
    handleView,
    handleEdit,
    handleDeleteClick,
    handleDeleteConfirm,
    handleToggleActive,
    deleteModal,
    setDeleteModal,
    fetchUserName,
    formatTimestamp,
  } = useTopupPlansList();

  const handleExport = async (format: ExportFormat) => {
    await exportTopupPlans(format, {
      plans,
      fetchUserName,
      formatTimestamp,
    });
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
        <Breadcrumbs items={[{ label: 'Topup Plans' }]} />

        {/* Page Header */}
        <PageHeader onAddPlan={handleAddPlan} onExport={handleExport} totalPlans={plans.length} />

        {/* Stats Cards */}
        <StatsCards plans={plans} />

        {/* Error Message */}
        <ErrorMessage message={error} />

        {/* Plans Table */}
        <PlansTable
          plans={plans}
          fetchUserName={fetchUserName}
          formatTimestamp={formatTimestamp}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onToggleActive={handleToggleActive}
        />

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, plan: null })}
          onConfirm={handleDeleteConfirm}
          title="Delete Topup Plan"
          message={`Are you sure you want to delete "${deleteModal.plan?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
        />
      </div>
    </AdminLayout>
  );
}
