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
import { exportContentSettings } from '@/lib/utils/exportAppSettingsSections';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';

import PageHeader from '@/components/app-settings/PageHeader';
import PrivacyPolicySettings from '@/components/app-settings/PrivacyPolicySettings';
import TermsSettings from '@/components/app-settings/TermsSettings';
import PremiumTermsSettings from '@/components/app-settings/PremiumTermsSettings';
import DeleteAccountReqSettings from '@/components/app-settings/DeleteAccountReqSettings';

export default function ContentSettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { settings, loading: contextLoading, updateLocalSettings } = useAppSettings();
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [originalData, setOriginalData] = useState<UpdateAppSettingsInput>({
    privacyPolicy: '',
    terms: '',
    premiumTerms: '',
    deleteAccountReq: '',
  });
  const [formData, setFormData] = useState<UpdateAppSettingsInput>({
    privacyPolicy: '',
    terms: '',
    premiumTerms: '',
    deleteAccountReq: '',
  });

  useEffect(() => {
    if (settings) {
      const data = {
        privacyPolicy: settings.privacyPolicy || '',
        terms: settings.terms || '',
        premiumTerms: settings.premiumTerms || '',
        deleteAccountReq: settings.deleteAccountReq || '',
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
      // Track changes
      const changes: FieldChange[] = [];
      
      if (formData.privacyPolicy !== originalData.privacyPolicy) {
        changes.push({
          field: 'privacyPolicy',
          fieldLabel: 'Privacy Policy URL',
          oldValue: originalData.privacyPolicy || '(empty)',
          newValue: formData.privacyPolicy || '(empty)',
        });
      }
      
      if (formData.terms !== originalData.terms) {
        changes.push({
          field: 'terms',
          fieldLabel: 'Terms & Conditions URL',
          oldValue: originalData.terms || '(empty)',
          newValue: formData.terms || '(empty)',
        });
      }

      if (formData.premiumTerms !== originalData.premiumTerms) {
        changes.push({
          field: 'premiumTerms',
          fieldLabel: 'Premium Terms URL',
          oldValue: originalData.premiumTerms || '(empty)',
          newValue: formData.premiumTerms || '(empty)',
        });
      }

      if (formData.deleteAccountReq !== originalData.deleteAccountReq) {
        changes.push({
          field: 'deleteAccountReq',
          fieldLabel: 'Delete Account Request URL',
          oldValue: originalData.deleteAccountReq || '(empty)',
          newValue: formData.deleteAccountReq || '(empty)',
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
      showToast('Content & legal settings updated successfully!', 'success');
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
      formData.privacyPolicy !== originalData.privacyPolicy ||
      formData.terms !== originalData.terms ||
      formData.premiumTerms !== originalData.premiumTerms ||
      formData.deleteAccountReq !== originalData.deleteAccountReq
    );
  };

  // Handle section export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      exportContentSettings(format, settings);
      showToast(`Content & legal settings exported as ${format.toUpperCase()}`, 'success');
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
            { label: 'Content & Legal' }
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
          title="Content & Legal"
          description="Configure privacy policy and terms & conditions"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PrivacyPolicySettings
            privacyPolicy={formData.privacyPolicy || ''}
            isEditing={isEditing}
            onChange={handleChange}
          />

          <TermsSettings
            terms={formData.terms || ''}
            isEditing={isEditing}
            onChange={handleChange}
          />

          <PremiumTermsSettings
            premiumTerms={formData.premiumTerms || ''}
            isEditing={isEditing}
            onChange={handleChange}
          />

          <DeleteAccountReqSettings
            deleteAccountReq={formData.deleteAccountReq || ''}
            isEditing={isEditing}
            onChange={handleChange}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
