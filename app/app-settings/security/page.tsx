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
import { exportSecuritySettings } from '@/lib/utils/exportAppSettingsSections';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';

import PageHeader from '@/components/app-settings/PageHeader';
import DeviceSecuritySettings from '@/components/app-settings/DeviceSecuritySettings';

export default function SecuritySettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { settings, loading: contextLoading, updateLocalSettings } = useAppSettings();
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [originalData, setOriginalData] = useState<UpdateAppSettingsInput>({
    maxAccountsPerDevice: 3,
  });
  const [formData, setFormData] = useState<UpdateAppSettingsInput>({
    maxAccountsPerDevice: 3,
  });

  useEffect(() => {
    if (settings) {
      const data = {
        maxAccountsPerDevice: settings.maxAccountsPerDevice || 3,
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      if (value === '' || value === null || value === undefined) {
        setFormData((prev) => ({
          ...prev,
          [name]: 3,
        }));
      } else {
        const numValue = parseInt(value);
        setFormData((prev) => ({
          ...prev,
          [name]: isNaN(numValue) ? 3 : numValue,
        }));
      }
    }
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
      if (formData.maxAccountsPerDevice && formData.maxAccountsPerDevice < 1) {
        throw new Error('Max accounts per device must be at least 1');
      }

      // Track changes
      const changes: FieldChange[] = [];
      
      if (formData.maxAccountsPerDevice !== originalData.maxAccountsPerDevice) {
        changes.push({
          field: 'maxAccountsPerDevice',
          fieldLabel: 'Max Accounts Per Device',
          oldValue: originalData.maxAccountsPerDevice,
          newValue: formData.maxAccountsPerDevice,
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
      showToast('Security settings updated successfully!', 'success');
    } catch (err: any) {
      console.error('Error updating settings:', err);
      showToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Check if there are any changes
  const hasChanges = () => {
    return formData.maxAccountsPerDevice !== originalData.maxAccountsPerDevice;
  };

  // Handle section export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      exportSecuritySettings(format, settings);
      showToast(`Security settings exported as ${format.toUpperCase()}`, 'success');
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
            { label: 'Security' }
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
          title="Security Settings"
          description="Configure device and account security settings"
        />

        <div className="grid grid-cols-1 gap-6">
          <DeviceSecuritySettings
            maxAccountsPerDevice={formData.maxAccountsPerDevice || 3}
            originalMaxAccounts={originalData.maxAccountsPerDevice || 3}
            isEditing={isEditing}
            onChange={handleChange}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
