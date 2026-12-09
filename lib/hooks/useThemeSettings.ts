import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { useThemeContext } from '@/lib/context/ThemeContext';
import {
  getActiveColors,
  getDefaultColors,
  updateActiveColors,
  getColorTemplates,
  setDefaultTemplate,
  deleteColorTemplate,
  clearAllDefaultTemplates,
} from '@/lib/services/theme.service';
import { ColorTemplate, ActiveThemeColors, DefaultThemeColors } from '@/lib/types/theme.types';

export function useThemeSettings() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { refreshTheme } = useThemeContext();

  // Data states
  const [activeColors, setActiveColors] = useState<ActiveThemeColors>({
    primary: '#000000',
    secondary: '#854836',
    accent: '#FFB22C',
    background: '#F7F7F7',
  });
  const [originalActiveColors, setOriginalActiveColors] = useState<ActiveThemeColors>({
    primary: '#000000',
    secondary: '#854836',
    accent: '#FFB22C',
    background: '#F7F7F7',
  });
  const [defaultColors, setDefaultColors] = useState<DefaultThemeColors>({
    primary: '#000000',
    secondary: '#854836',
    accent: '#FFB22C',
    background: '#F7F7F7',
  });
  const [templates, setTemplates] = useState<ColorTemplate[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modal states
  const [restoreModal, setRestoreModal] = useState({ isOpen: false });
  const [applyModal, setApplyModal] = useState<{
    isOpen: boolean;
    template: ColorTemplate | null;
  }>({ isOpen: false, template: null });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    template: ColorTemplate | null;
  }>({ isOpen: false, template: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [colors, defaults, templateData] = await Promise.all([
        getActiveColors(true),
        getDefaultColors(true),
        getColorTemplates(true),
      ]);
      
      if (colors) {
        setActiveColors(colors);
        setOriginalActiveColors(colors);
      }
      if (defaults) {
        setDefaultColors(defaults);
      }
      setTemplates(templateData);
    } catch (error) {
      console.error('Error loading data:', error);
      showToast('Failed to load theme data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const hasChanges = () => {
    return (
      activeColors.primary !== originalActiveColors.primary ||
      activeColors.secondary !== originalActiveColors.secondary ||
      activeColors.accent !== originalActiveColors.accent ||
      activeColors.background !== originalActiveColors.background
    );
  };

  const handleRestoreToDefaultClick = () => {
    setRestoreModal({ isOpen: true });
  };

  const handleRestoreToDefaultConfirm = async () => {
    try {
      setSaving(true);
      
      // Set all templates' isDefault to false using service
      await clearAllDefaultTemplates();
      
      // Then update active colors to default
      await updateActiveColors(defaultColors);
      setActiveColors(defaultColors);
      setOriginalActiveColors(defaultColors);
      await refreshTheme();
      
      // Reload templates to reflect the changes
      await loadData();
      
      showToast('Colors restored to default successfully', 'success');
      setRestoreModal({ isOpen: false });
    } catch (error: any) {
      console.error('Error restoring to default:', error);
      showToast(error.message || 'Failed to restore to default', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveActiveColors = async () => {
    try {
      setSaving(true);
      
      // Set all templates' isDefault to false using service
      await clearAllDefaultTemplates();
      
      // Update active colors
      await updateActiveColors(activeColors);
      setOriginalActiveColors(activeColors);
      await refreshTheme();
      
      // Reload templates to reflect the changes
      await loadData();
      
      showToast('Active theme colors updated successfully', 'success');
    } catch (error: any) {
      console.error('Error saving active colors:', error);
      showToast(error.message || 'Failed to save active colors', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNew = () => {
    router.push('/settings/theme/add');
  };

  const handleEdit = (template: ColorTemplate) => {
    router.push(`/settings/theme/edit/${template.id}`);
  };

  const handleApplyTemplateClick = (template: ColorTemplate) => {
    setApplyModal({ isOpen: true, template });
  };

  const handleApplyTemplateConfirm = async () => {
    if (!applyModal.template) return;

    try {
      setSaving(true);
      await setDefaultTemplate(applyModal.template.id);
      showToast('Template applied successfully', 'success');
      await loadData();
      await refreshTheme();
      setApplyModal({ isOpen: false, template: null });
    } catch (error: any) {
      console.error('Error applying template:', error);
      showToast(error.message || 'Failed to apply template', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (template: ColorTemplate) => {
    if (template.isDefault) {
      showToast('Cannot delete the active template', 'error');
      return;
    }
    setDeleteModal({ isOpen: true, template });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.template) return;

    try {
      await deleteColorTemplate(deleteModal.template.id);
      showToast('Template deleted successfully', 'success');
      await loadData();
      setDeleteModal({ isOpen: false, template: null });
    } catch (error: any) {
      console.error('Error deleting template:', error);
      showToast(error.message || 'Failed to delete template', 'error');
    }
  };

  return {
    // Data
    activeColors,
    setActiveColors,
    defaultColors,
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
  };
}
