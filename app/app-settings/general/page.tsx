'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { UpdateAppSettingsInput } from '@/lib/types/app-settings.types';
import { updateAppSettings } from '@/lib/services/app-settings.service';
import { logAppSettingsActivity } from '@/lib/services/app-settings-activity.service';
import { FieldChange } from '@/lib/types/app-settings-activity.types';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { useAppSettings } from '@/lib/contexts/AppSettingsContext';
import { exportGeneralSettings } from '@/lib/utils/exportAppSettingsSections';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';

import PageHeader from '@/components/app-settings/PageHeader';
import VersionSettings from '@/components/app-settings/VersionSettings';
import LanguageSettings from '@/components/app-settings/LanguageSettings';

export default function GeneralSettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { settings, loading: contextLoading, updateLocalSettings } = useAppSettings();
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newLanguage, setNewLanguage] = useState('');
  
  // Use a flat interface for the local form state to simplify UI binding
  interface GeneralFormState {
    minimumVersion: string;
    liveVersion: string;
    googleReviewVersion: string;
    googleReviewVersionCode: string;
    languagesSupported: string[];
  }

  const [originalData, setOriginalData] = useState<GeneralFormState>({
    minimumVersion: '',
    liveVersion: '',
    googleReviewVersion: '',
    googleReviewVersionCode: '',
    languagesSupported: [],
  });
  const [formData, setFormData] = useState<GeneralFormState>({
    minimumVersion: '',
    liveVersion: '',
    googleReviewVersion: '',
    googleReviewVersionCode: '',
    languagesSupported: [],
  });

  useEffect(() => {
    if (settings) {
      const data = {
        minimumVersion: settings.minimumVersion || '',
        liveVersion: settings.liveVersion || '',
        googleReviewVersion: settings.googleReview?.googleReviewVersion || '',
        googleReviewVersionCode: settings.googleReview?.googleReviewVersionCode || '',
        languagesSupported: settings.languagesSupported || [],
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddLanguage = () => {
    if (!isEditing) return;
    
    if (newLanguage.trim() && formData.languagesSupported) {
      if (!formData.languagesSupported.includes(newLanguage.trim())) {
        setFormData((prev) => ({
          ...prev,
          languagesSupported: [...(prev.languagesSupported || []), newLanguage.trim()],
        }));
        setNewLanguage('');
      } else {
        showToast('Language already exists', 'error');
      }
    }
  };

  const handleRemoveLanguage = (language: string) => {
    if (!isEditing) return;
    
    setFormData((prev) => ({
      ...prev,
      languagesSupported: (prev.languagesSupported || []).filter((l) => l !== language),
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(originalData);
    setNewLanguage('');
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      if (!formData.minimumVersion?.trim()) {
        throw new Error('Minimum version is required');
      }
      if (!formData.liveVersion?.trim()) {
        throw new Error('Live version is required');
      }
      if (!formData.languagesSupported || formData.languagesSupported.length === 0) {
        throw new Error('At least one language is required');
      }

      // Track changes
      const changes: FieldChange[] = [];
      
      if (formData.minimumVersion !== originalData.minimumVersion) {
        changes.push({
          field: 'minimumVersion',
          fieldLabel: 'Minimum Version',
          oldValue: originalData.minimumVersion,
          newValue: formData.minimumVersion,
        });
      }
      
      if (formData.liveVersion !== originalData.liveVersion) {
        changes.push({
          field: 'liveVersion',
          fieldLabel: 'Live Version',
          oldValue: originalData.liveVersion,
          newValue: formData.liveVersion,
        });
      }

      if (formData.googleReviewVersion !== originalData.googleReviewVersion) {
        changes.push({
          field: 'googleReviewVersion',
          fieldLabel: 'Google Review Version',
          oldValue: originalData.googleReviewVersion || '(empty)',
          newValue: formData.googleReviewVersion || '(empty)',
        });
      }

      if (formData.googleReviewVersionCode !== originalData.googleReviewVersionCode) {
        changes.push({
          field: 'googleReviewVersionCode',
          fieldLabel: 'Google Review Version Code',
          oldValue: originalData.googleReviewVersionCode || '(empty)',
          newValue: formData.googleReviewVersionCode || '(empty)',
        });
      }
      
      if (JSON.stringify(formData.languagesSupported) !== JSON.stringify(originalData.languagesSupported)) {
        changes.push({
          field: 'languagesSupported',
          fieldLabel: 'Supported Languages',
          oldValue: originalData.languagesSupported?.join(', ') || '',
          newValue: formData.languagesSupported?.join(', ') || '',
        });
      }

      const updatePayload: UpdateAppSettingsInput = {
        minimumVersion: formData.minimumVersion,
        liveVersion: formData.liveVersion,
        languagesSupported: formData.languagesSupported,
        googleReview: {
          googleReviewVersion: formData.googleReviewVersion,
          googleReviewVersionCode: formData.googleReviewVersionCode,
        }
      };

      await updateAppSettings(updatePayload);
      
      // Update context cache (with the nested structure for the context)
      updateLocalSettings({
        ...updatePayload,
        googleReview: {
          googleReviewVersion: formData.googleReviewVersion || '',
          googleReviewVersionCode: formData.googleReviewVersionCode || '',
        }
      } as any);
      
      // Log activity if there are changes and user is logged in
      if (changes.length > 0 && user) {
        await logAppSettingsActivity({
          adminId: user.id,
          adminName: user.name,
          adminEmail: user.email,
          changes,
        });
      }
      
      setOriginalData(formData);
      setIsEditing(false);
      showToast('General settings updated successfully!', 'success');
    } catch (err: any) {
      console.error('Error updating settings:', err);
      showToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Check if there are any changes
  const hasChanges = () => {
    return (
      formData.minimumVersion !== originalData.minimumVersion ||
      formData.liveVersion !== originalData.liveVersion ||
      formData.googleReviewVersion !== originalData.googleReviewVersion ||
      formData.googleReviewVersionCode !== originalData.googleReviewVersionCode ||
      JSON.stringify(formData.languagesSupported) !== JSON.stringify(originalData.languagesSupported)
    );
  };

  // Handle section export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      exportGeneralSettings(format, settings);
      showToast(`General settings exported as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      console.error('Error exporting settings:', err);
      showToast('Failed to export settings', 'error');
    }
  };

  // Handle full export
  const handleExportAll = async (format: 'csv' | 'json') => {
    try {
      exportAppSettings(format, settings);
      showToast(`All app settings exported as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      console.error('Error exporting all settings:', err);
      showToast('Failed to export all settings', 'error');
    }
  };

  if (contextLoading) {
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
        <Breadcrumbs 
          items={[
            { label: 'App Settings', href: '/app-settings' },
            { label: 'General Settings' }
          ]} 
        />

        <PageHeader
          isEditing={isEditing}
          saving={saving}
          hasChanges={hasChanges()}
          onEdit={handleEdit}
          onCancel={handleCancel}
          onSave={handleSave}
          onExport={handleExport}
          onExportAll={handleExportAll}
          title="General Settings"
          description="Configure app version and supported languages"
        />

        <div className="grid grid-cols-1 gap-6">
          <VersionSettings
            minimumVersion={formData.minimumVersion || ''}
            liveVersion={formData.liveVersion || ''}
            googleReviewVersion={formData.googleReviewVersion || ''}
            googleReviewVersionCode={formData.googleReviewVersionCode || ''}
            isEditing={isEditing}
            onChange={handleChange}
          />

          <LanguageSettings
            languages={formData.languagesSupported || []}
            newLanguage={newLanguage}
            isEditing={isEditing}
            onNewLanguageChange={setNewLanguage}
            onAddLanguage={handleAddLanguage}
            onRemoveLanguage={handleRemoveLanguage}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
