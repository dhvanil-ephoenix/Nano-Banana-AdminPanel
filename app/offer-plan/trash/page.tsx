'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useOfferPlansTrash } from '@/lib/hooks/useOfferPlansTrash';
import TrashTable from '@/components/offer-plan/trash/TrashTable';
import ConfirmModal from '@/components/ConfirmModal';
import { Icons } from '@/config/icons';
import PageHeader from '@/components/offer-plan/list/PageHeader';
import StatsCards from '@/components/offer-plan/list/StatsCards';
import { exportOfferPlans, ExportFormat } from '@/lib/utils/exportOfferPlans';
import { useRouter } from 'next/navigation';

export default function OfferPlansTrashPage() {
  const router = useRouter();
  const {
    plans,
    filteredPlans,
    userCache,
    loading,
    searchQuery,
    setSearchQuery,
    handleRestoreClick,
    handleRestoreConfirm,
    restoreModal,
    setRestoreModal,
    handleDeleteClick,
    handleDeleteConfirm,
    deleteModal,
    setDeleteModal,
    fetchUserName,
  } = useOfferPlansTrash() as any;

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

  return (
    <AdminLayout>
      <div className="w-full">
        <Breadcrumbs
          items={[
            { label: 'Offer Plans', href: '/offer-plan' },
            { label: 'Trash' },
          ]}
        />

        <PageHeader 
          onAdd={() => router.push('/offer-plan/add')} 
          onExport={handleExport}
          totalPlans={filteredPlans.length}
        />

        <StatsCards plans={plans} />

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
          </div>
        ) : (
          <TrashTable
            plans={filteredPlans}
            userCache={userCache}
            onRestore={handleRestoreClick}
            onPermanentDelete={handleDeleteClick}
            formatTimestamp={formatTimestamp}
          />
        )}

        <ConfirmModal
          isOpen={restoreModal.isOpen}
          onClose={() => setRestoreModal({ isOpen: false, plan: null })}
          onConfirm={handleRestoreConfirm}
          title="Restore Offer Plan"
          message={`Are you sure you want to restore the offer plan "${restoreModal.plan?.name}"? It will be moved back to the main list as a draft.`}
          confirmText="Restore"
          type="info"
        />

        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, plan: null })}
          onConfirm={handleDeleteConfirm}
          title="Permanently Delete Offer Plan"
          message={`Are you sure you want to permanently delete the offer plan "${deleteModal.plan?.name}"? This action CANNOT be undone.`}
          confirmText="Permanently Delete"
          type="danger"
        />
      </div>
    </AdminLayout>
  );
}
