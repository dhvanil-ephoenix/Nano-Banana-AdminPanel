'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import ConfirmModal from '@/components/ConfirmModal';
import { useThemeSettings } from '@/lib/hooks/useThemeSettings';

// Import theme components
import ActiveThemeSection from '@/components/settings/theme/ActiveThemeSection';
import ColorTemplatesSection from '@/components/settings/theme/ColorTemplatesSection';

export default function ThemeSettingsPage() {
  const {
    // Data
    activeColors,
    setActiveColors,
    templates,
    
    // Loading states
    loading,
    saving,
    
    // Utilities
    hasChanges,
    
    // Handlers
    handleSaveActiveColors,
    handleRestoreToDefaultClick,
    handleAddNew,
    handleEdit,
    handleApplyTemplateClick,
    handleDeleteClick,
    
    // Modals
    restoreModal,
    setRestoreModal,
    handleRestoreToDefaultConfirm,
    applyModal,
    setApplyModal,
    handleApplyTemplateConfirm,
    deleteModal,
    setDeleteModal,
    handleDeleteConfirm,
  } = useThemeSettings();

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
        <Breadcrumbs 
          items={[
            { label: 'Settings' },
            { label: 'Theme' }
          ]} 
        />

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Theme Colors
          </h1>
          <p className="text-secondary mt-2 font-body">
            Manage your application's color theme
          </p>
        </div>

        {/* Active Theme Colors Section */}
        <ActiveThemeSection
          activeColors={activeColors}
          setActiveColors={setActiveColors}
          hasChanges={hasChanges()}
          saving={saving}
          onSave={handleSaveActiveColors}
          onRestoreToDefault={handleRestoreToDefaultClick}
        />

        {/* Color Templates Section */}
        <ColorTemplatesSection
          templates={templates}
          onAddNew={handleAddNew}
          onApply={handleApplyTemplateClick}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      </div>

      {/* Restore to Default Confirmation Modal */}
      <ConfirmModal
        isOpen={restoreModal.isOpen}
        onClose={() => setRestoreModal({ isOpen: false })}
        onConfirm={handleRestoreToDefaultConfirm}
        title="Restore to Default Colors"
        message="Are you sure you want to restore to default colors? This will reset your active theme to the original default colors."
        confirmText="Restore"
        cancelText="Cancel"
        type="warning"
      />

      {/* Apply Template Confirmation Modal */}
      <ConfirmModal
        isOpen={applyModal.isOpen}
        onClose={() => setApplyModal({ isOpen: false, template: null })}
        onConfirm={handleApplyTemplateConfirm}
        title="Apply Color Template"
        message={`Are you sure you want to apply "${applyModal.template?.name}"? This will change your active theme colors.`}
        confirmText="Apply"
        cancelText="Cancel"
        type="warning"
      />

      {/* Delete Template Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, template: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Template"
        message={`Are you sure you want to delete "${deleteModal.template?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </AdminLayout>
  );
}
