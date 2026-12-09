'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { UpdateAppSettingsInput, ModelConfig } from '@/lib/types/app-settings.types';
import { updateAppSettings } from '@/lib/services/app-settings.service';
import { logAppSettingsActivity } from '@/lib/services/app-settings-activity.service';
import { FieldChange } from '@/lib/types/app-settings-activity.types';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { useAppSettings } from '@/lib/contexts/AppSettingsContext';
import { exportModelsSettings } from '@/lib/utils/exportAppSettingsSections';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';

import PageHeader from '@/components/app-settings/PageHeader';
import ModelSettings from '@/components/app-settings/ModelSettings';

export default function ModelsSettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { settings, loading: contextLoading, updateLocalSettings } = useAppSettings();
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [originalData, setOriginalData] = useState<UpdateAppSettingsInput>({
    defaultModel: { provider: '', model: '' },
    forceDefaultModel: false,
    fallbackModelSequence: [],
  });
  const [formData, setFormData] = useState<UpdateAppSettingsInput>({
    defaultModel: { provider: '', model: '' },
    forceDefaultModel: false,
    fallbackModelSequence: [],
  });

  useEffect(() => {
    if (settings) {
      const data = {
        defaultModel: settings.defaultModel || { provider: '', model: '' },
        forceDefaultModel: settings.forceDefaultModel || false,
        fallbackModelSequence: settings.fallbackModelSequence || [],
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [settings]);

  const handleDefaultModelChange = (model: ModelConfig) => {
    setFormData((prev) => ({
      ...prev,
      defaultModel: model,
    }));
  };

  const handleToggleChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      forceDefaultModel: checked,
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(originalData);
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      if (!formData.defaultModel?.provider || !formData.defaultModel?.model) {
        throw new Error('Default model provider and model are required');
      }

      // Track changes
      const changes: FieldChange[] = [];
      
      if (JSON.stringify(formData.defaultModel) !== JSON.stringify(originalData.defaultModel)) {
        changes.push({
          field: 'defaultModel',
          fieldLabel: 'Default Model',
          oldValue: originalData.defaultModel || { provider: '', model: '' },
          newValue: formData.defaultModel,
        });
      }
      
      if (formData.forceDefaultModel !== originalData.forceDefaultModel) {
        changes.push({
          field: 'forceDefaultModel',
          fieldLabel: 'Force Default Model',
          oldValue: originalData.forceDefaultModel ? 'Enabled' : 'Disabled',
          newValue: formData.forceDefaultModel ? 'Enabled' : 'Disabled',
        });
      }
      
      if (JSON.stringify(formData.fallbackModelSequence) !== JSON.stringify(originalData.fallbackModelSequence)) {
        changes.push({
          field: 'fallbackModelSequence',
          fieldLabel: 'Fallback Model Sequence',
          oldValue: originalData.fallbackModelSequence || [],
          newValue: formData.fallbackModelSequence || [],
        });
      }

      await updateAppSettings(formData);
      
      // Update context cache
      updateLocalSettings(formData);
      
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
      showToast('AI model settings updated successfully!', 'success');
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
      JSON.stringify(formData.defaultModel) !== JSON.stringify(originalData.defaultModel) ||
      formData.forceDefaultModel !== originalData.forceDefaultModel ||
      JSON.stringify(formData.fallbackModelSequence) !== JSON.stringify(originalData.fallbackModelSequence)
    );
  };

  // Handle section export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      exportModelsSettings(format, settings);
      showToast(`AI model settings exported as ${format.toUpperCase()}`, 'success');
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
            { label: 'AI Models' }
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
          title="AI Models"
          description="Configure AI models for image generation"
        />

        <div className="grid grid-cols-1 gap-6">
          <ModelSettings
            defaultModel={formData.defaultModel || { provider: '', model: '' }}
            forceDefaultModel={formData.forceDefaultModel || false}
            fallbackModelSequence={formData.fallbackModelSequence || []}
            isEditing={isEditing}
            onDefaultModelChange={handleDefaultModelChange}
            onToggleChange={handleToggleChange}
            onSequenceChange={(sequence) => setFormData(prev => ({ ...prev, fallbackModelSequence: sequence }))}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
