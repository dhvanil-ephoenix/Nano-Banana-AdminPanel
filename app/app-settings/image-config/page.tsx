'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { UpdateAppSettingsInput, ImageGenerationConfig } from '@/lib/types/app-settings.types';
import { updateAppSettings } from '@/lib/services/app-settings.service';
import { logAppSettingsActivity } from '@/lib/services/app-settings-activity.service';
import { FieldChange } from '@/lib/types/app-settings-activity.types';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { useAppSettings } from '@/lib/contexts/AppSettingsContext';
import { exportImageConfigSettings } from '@/lib/utils/exportAppSettingsSections';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';

import PageHeader from '@/components/app-settings/PageHeader';
import ImageEndpointSettings from '@/components/app-settings/ImageEndpointSettings';
import ImageApiDocSettings from '@/components/app-settings/ImageApiDocSettings';
import ApiPrefixSettings from '@/components/app-settings/ApiPrefixSettings';
import ApiVersionSettings from '@/components/app-settings/ApiVersionSettings';
import ImageUrlPrefixSettings from '@/components/app-settings/ImageUrlPrefixSettings';
import ImageApiPreview from '@/components/app-settings/ImageApiPreview';

export default function ImageConfigPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { settings, loading: contextLoading, updateLocalSettings } = useAppSettings();
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const emptyConfig: ImageGenerationConfig = {
    imageGenerationEndpoint: '',
    imageGenerationApiDoc: '',
    apiPrefix: '',
    apiVersion: '',
    imageUrlPrefix: '',
    thumbnailUrlPrefix: '',
  };

  const [formData, setFormData] = useState<{
    imageConfig: ImageGenerationConfig;
    stagingImageConfig: ImageGenerationConfig;
  }>({
    imageConfig: { ...emptyConfig },
    stagingImageConfig: { ...emptyConfig },
  });

  const [originalData, setOriginalData] = useState<{
    imageConfig: ImageGenerationConfig;
    stagingImageConfig: ImageGenerationConfig;
  }>({
    imageConfig: { ...emptyConfig },
    stagingImageConfig: { ...emptyConfig },
  });

  useEffect(() => {
    if (settings) {
      const data = {
        imageConfig: {
          imageGenerationEndpoint: settings.imageConfig?.imageGenerationEndpoint || '',
          imageGenerationApiDoc: settings.imageConfig?.imageGenerationApiDoc || '',
          apiPrefix: settings.imageConfig?.apiPrefix || '',
          apiVersion: settings.imageConfig?.apiVersion || '',
          imageUrlPrefix: settings.imageConfig?.imageUrlPrefix || '',
          thumbnailUrlPrefix: settings.imageConfig?.thumbnailUrlPrefix || '',
        },
        stagingImageConfig: {
          imageGenerationEndpoint: settings.stagingImageConfig?.imageGenerationEndpoint || '',
          imageGenerationApiDoc: settings.stagingImageConfig?.imageGenerationApiDoc || '',
          apiPrefix: settings.stagingImageConfig?.apiPrefix || '',
          apiVersion: settings.stagingImageConfig?.apiVersion || '',
          imageUrlPrefix: settings.stagingImageConfig?.imageUrlPrefix || '',
          thumbnailUrlPrefix: settings.stagingImageConfig?.thumbnailUrlPrefix || '',
        },
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, [settings]);

  const handleConfigChange = (configType: 'imageConfig' | 'stagingImageConfig', e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [configType]: {
        ...prev[configType],
        [name]: value,
      },
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(originalData);
  };

  const sanitizeConfig = (config: ImageGenerationConfig): ImageGenerationConfig => {
    return {
      imageGenerationEndpoint: (config.imageGenerationEndpoint || '').trim().replace(/\/+$/, ''),
      imageGenerationApiDoc: (config.imageGenerationApiDoc || '').trim(),
      apiPrefix: (config.apiPrefix || '').trim().replace(/^\/+|\/+$/g, ''),
      apiVersion: (config.apiVersion || '').trim().replace(/^\/+|\/+$/g, ''),
      imageUrlPrefix: (config.imageUrlPrefix || '').trim().replace(/\/+$/, ''),
      thumbnailUrlPrefix: (config.thumbnailUrlPrefix || '').trim().replace(/\/+$/, ''),
    };
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const sanitizedProd = sanitizeConfig(formData.imageConfig);
      const sanitizedStaging = sanitizeConfig(formData.stagingImageConfig);

      const changes: FieldChange[] = [];
      
      // Track Prod Changes
      Object.entries(sanitizedProd).forEach(([key, value]) => {
        const oldValue = (originalData.imageConfig as any)[key] || '';
        if (value !== oldValue) {
          changes.push({
            field: `imageConfig.${key}`,
            fieldLabel: `Production ${key}`,
            oldValue: oldValue || '(empty)',
            newValue: value || '(empty)',
          });
        }
      });

      // Track Staging Changes
      Object.entries(sanitizedStaging).forEach(([key, value]) => {
        const oldValue = (originalData.stagingImageConfig as any)[key] || '';
        if (value !== oldValue) {
          changes.push({
            field: `stagingImageConfig.${key}`,
            fieldLabel: `Staging ${key}`,
            oldValue: oldValue || '(empty)',
            newValue: value || '(empty)',
          });
        }
      });

      const updatePayload: UpdateAppSettingsInput = {
        imageConfig: sanitizedProd,
        stagingImageConfig: sanitizedStaging,
      };

      await updateAppSettings(updatePayload);
      updateLocalSettings(updatePayload as any);
      
      setFormData({
        imageConfig: sanitizedProd,
        stagingImageConfig: sanitizedStaging,
      });
      setOriginalData({
        imageConfig: sanitizedProd,
        stagingImageConfig: sanitizedStaging,
      });
      
      if (changes.length > 0 && user) {
        await logAppSettingsActivity({
          adminId: user.id,
          adminName: user.name,
          adminEmail: user.email,
          changes,
        });
      }
      
      setIsEditing(false);
      showToast('Image Configuration updated successfully!', 'success');
    } catch (err: any) {
      console.error('Error updating settings:', err);
      showToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = () => {
    return JSON.stringify(formData) !== JSON.stringify(originalData);
  };

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      exportImageConfigSettings(format, settings);
      showToast(`Image Config settings exported as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      console.error('Error exporting settings:', err);
      showToast('Failed to export settings', 'error');
    }
  };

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
            { label: 'Image Config' }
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
          title="Image Configuration"
          description="Configure production and staging endpoints for image generation and delivery"
        />

        {/* Production Configuration */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 border-l-4 border-accent pl-4">
            <h2 className="text-2xl font-bold text-primary font-heading">Production Environment</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ImageEndpointSettings
              imageGenerationEndpoint={formData.imageConfig.imageGenerationEndpoint}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('imageConfig', e)}
            />
            <ImageApiDocSettings
              imageGenerationApiDoc={formData.imageConfig.imageGenerationApiDoc}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('imageConfig', e)}
            />
            <ApiPrefixSettings
              apiPrefix={formData.imageConfig.apiPrefix}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('imageConfig', e)}
            />
            <ApiVersionSettings
              apiVersion={formData.imageConfig.apiVersion}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('imageConfig', e)}
            />
            <ImageUrlPrefixSettings
              imageUrlPrefix={formData.imageConfig.imageUrlPrefix}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('imageConfig', e)}
            />
            <div className="lg:col-span-2">
              <ImageApiPreview 
                imageGenerationEndpoint={formData.imageConfig.imageGenerationEndpoint}
                apiPrefix={formData.imageConfig.apiPrefix}
                apiVersion={formData.imageConfig.apiVersion}
                title="Production API Preview"
              />
            </div>
          </div>
        </section>

        <div className="border-t border-primary/10 my-8"></div>

        {/* Staging Configuration */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 border-l-4 border-secondary pl-4">
            <h2 className="text-2xl font-bold text-primary font-heading">Staging Environment</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ImageEndpointSettings
              id="staging_endpoint"
              name="imageGenerationEndpoint"
              imageGenerationEndpoint={formData.stagingImageConfig.imageGenerationEndpoint}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('stagingImageConfig', e)}
            />
            <ImageApiDocSettings
              id="staging_doc"
              name="imageGenerationApiDoc"
              imageGenerationApiDoc={formData.stagingImageConfig.imageGenerationApiDoc}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('stagingImageConfig', e)}
            />
            <ApiPrefixSettings
              id="staging_prefix"
              name="apiPrefix"
              apiPrefix={formData.stagingImageConfig.apiPrefix}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('stagingImageConfig', e)}
            />
            <ApiVersionSettings
              id="staging_version"
              name="apiVersion"
              apiVersion={formData.stagingImageConfig.apiVersion}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('stagingImageConfig', e)}
            />
            <ImageUrlPrefixSettings
              id="staging_url_prefix"
              name="imageUrlPrefix"
              imageUrlPrefix={formData.stagingImageConfig.imageUrlPrefix}
              isEditing={isEditing}
              onChange={(e) => handleConfigChange('stagingImageConfig', e)}
            />
            <div className="lg:col-span-2">
              <ImageApiPreview 
                imageGenerationEndpoint={formData.stagingImageConfig.imageGenerationEndpoint}
                apiPrefix={formData.stagingImageConfig.apiPrefix}
                apiVersion={formData.stagingImageConfig.apiVersion}
                title="Staging API Preview"
                description="Concatenated URL for the staging environment"
              />
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
