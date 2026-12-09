'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import {
  BannerPrompt,
  UpdateAppSettingsInput,
} from '@/lib/types/app-settings.types';
import { updateAppSettings } from '@/lib/services/app-settings.service';
import { logAppSettingsActivity } from '@/lib/services/app-settings-activity.service';
import { FieldChange } from '@/lib/types/app-settings-activity.types';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { useAppSettings } from '@/lib/contexts/AppSettingsContext';
import { exportBannersSettings } from '@/lib/utils/exportAppSettingsSections';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';

import PageHeader from '@/components/app-settings/PageHeader';
import BannerSettings from '@/components/app-settings/BannerSettings';
import {
  deleteStoredImage,
  uploadImageFile,
} from '@/lib/utils/image-storage.client';

interface BannersFormState {
  banners: BannerPrompt[];
}

function sanitizeBannersForSave(banners: BannerPrompt[]): BannerPrompt[] {
  return banners.map((banner, index) => ({
    promptId: banner.promptId,
    order: index,
    image: banner.image || null,
  }));
}

export default function BannersSettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { settings, loading: contextLoading, updateLocalSettings } = useAppSettings();
  const [saving, setSaving] = useState(false);
  const [originalData, setOriginalData] = useState<BannersFormState>({
    banners: [],
  });
  const [formData, setFormData] = useState<BannersFormState>({
    banners: [],
  });

  useEffect(() => {
    if (settings) {
      const data = {
        banners: settings.banners || [],
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [settings]);

  const handleCancel = () => {
    setFormData(originalData);
  };

  const handlePersistBanners = async (nextBanners: BannerPrompt[]) => {
    const preparedBanners = sanitizeBannersForSave(nextBanners);
    const previousBanners = sanitizeBannersForSave(originalData.banners || []);
    const hasBannerChanges =
      JSON.stringify(preparedBanners) !== JSON.stringify(previousBanners);

    if (!hasBannerChanges) {
      return;
    }

    const settingsPayload: UpdateAppSettingsInput = {
      banners: preparedBanners,
    };

    await updateAppSettings(settingsPayload);
    updateLocalSettings(settingsPayload);

    const oldImages = (originalData.banners || [])
      .map((banner) => banner.image)
      .filter((image): image is NonNullable<typeof image> => Boolean(image?.key));
    const newImageKeys = new Set(
      preparedBanners
        .map((banner) => banner.image?.key)
        .filter((key): key is string => Boolean(key))
    );

    await Promise.allSettled(
      oldImages
        .filter((image) => image.key && !newImageKeys.has(image.key))
        .map((image) => deleteStoredImage(image))
    );

    if (user) {
      await logAppSettingsActivity({
        adminId: user.id,
        adminName: user.name,
        adminEmail: user.email,
        changes: [
          {
            field: 'banners',
            fieldLabel: 'Banner Images',
            oldValue: previousBanners,
            newValue: preparedBanners,
          },
        ],
      });
    }

    const nextState: BannersFormState = {
      banners: preparedBanners,
    };
    setFormData(nextState);
    setOriginalData(nextState);
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const preparedBanners = sanitizeBannersForSave(formData.banners || []);
      const previousBanners = sanitizeBannersForSave(originalData.banners || []);
      const hasBannerChanges =
        JSON.stringify(preparedBanners) !== JSON.stringify(previousBanners);

      if (!hasBannerChanges) {
        showToast('No banner changes to save.', 'success');
        return;
      }

      // Track changes
      const changes: FieldChange[] = [];

      if (hasBannerChanges) {
        changes.push({
          field: 'banners',
          fieldLabel: 'Banner Images',
          oldValue: previousBanners,
          newValue: preparedBanners,
        });
      }

      const settingsPayload: UpdateAppSettingsInput = {
        banners: preparedBanners,
      };

      await updateAppSettings(settingsPayload);
      
      // Update context cache
      updateLocalSettings(settingsPayload);

      const oldImages = (originalData.banners || [])
        .map((banner) => banner.image)
        .filter((image): image is NonNullable<typeof image> => Boolean(image?.key));
      const newImageKeys = new Set(
        preparedBanners
          .map((banner) => banner.image?.key)
          .filter((key): key is string => Boolean(key))
      );

      await Promise.allSettled(
        oldImages
          .filter((image) => image.key && !newImageKeys.has(image.key))
          .map((image) => deleteStoredImage(image))
      );
      
      // Log activity if there are changes and user is logged in
      if (changes.length > 0 && user) {
        await logAppSettingsActivity({
          adminId: user.id,
          adminName: user.name,
          adminEmail: user.email,
          changes,
        });
      }

      const nextState: BannersFormState = {
        banners: preparedBanners,
      };

      setFormData(nextState);
      setOriginalData(nextState);
      showToast('Banner settings updated successfully!', 'success');
    } catch (err: any) {
      console.error('Error updating settings:', err);
      showToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Check if there are any changes
  const hasChanges = () => {
    return JSON.stringify(formData.banners) !== JSON.stringify(originalData.banners);
  };

  // Handle section export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      exportBannersSettings(format, settings);
      showToast(`Banner settings exported as ${format.toUpperCase()}`, 'success');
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
            { label: 'Banners' }
          ]} 
        />

        <PageHeader
          isEditing={true}
          saving={saving}
          hasChanges={hasChanges()}
          onEdit={() => {}}
          onCancel={handleCancel}
          onSave={handleSave}
          onExport={handleExport}
          onExportAll={handleExportAll}
          title="Banner Settings"
          description="Configure banner images for the app"
          showEditButton={false}
          showSaveActions={false}
        />

        <div className="grid grid-cols-1 gap-6">
          <BannerSettings
            banners={formData.banners || []}
            isEditing={true}
            onChange={(banners) => setFormData(prev => ({ ...prev, banners }))}
            onUploadCroppedImage={(file) => uploadImageFile(file, 'banner-images')}
            onPersistBanners={handlePersistBanners}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
