'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { getColorTemplates, updateColorTemplate } from '@/lib/services/theme.service';
import { ColorTemplate } from '@/lib/types/theme.types';

export default function EditColorTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const templateId = params.id as string;

  const [formData, setFormData] = useState({
    name: '',
    primary: '#000000',
    secondary: '#854836',
    accent: '#FFB22C',
    background: '#F7F7F7',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      const templates = await getColorTemplates(true);
      const template = templates.find(t => t.id === templateId);

      if (!template) {
        showToast('Template not found', 'error');
        router.push('/settings/theme');
        return;
      }

      setFormData({
        name: template.name,
        primary: template.colors.primary,
        secondary: template.colors.secondary,
        accent: template.colors.accent,
        background: template.colors.background,
      });
    } catch (error) {
      console.error('Error loading template:', error);
      showToast('Failed to load template', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/settings/theme');
  };

  const handleSave = async () => {
    if (!user) {
      showToast('You must be logged in', 'error');
      return;
    }

    if (!formData.name.trim()) {
      showToast('Please enter a template name', 'error');
      return;
    }

    try {
      setSaving(true);
      
      const colors = {
        primary: formData.primary,
        secondary: formData.secondary,
        accent: formData.accent,
        background: formData.background,
      };

      await updateColorTemplate(templateId, formData.name, colors);
      showToast('Template updated successfully', 'success');
      router.push('/settings/theme');
    } catch (error: any) {
      console.error('Error updating template:', error);
      showToast(error.message || 'Failed to update template', 'error');
    } finally {
      setSaving(false);
    }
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
        <Breadcrumbs 
          items={[
            { label: 'Settings' },
            { label: 'Theme', href: '/settings/theme' },
            { label: 'Edit Template' }
          ]} 
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Theme Settings</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Edit Color Template
          </h1>
          <p className="text-secondary mt-2 font-body">
            Update your color template preset
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-lg border border-primary/10 p-8">
          <div className="space-y-6">
            {/* Template Name */}
            <div>
              <label className="block text-sm font-semibold text-primary font-body mb-2">
                Template Name <span className="text-secondary-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter template name..."
                className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Color */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Primary Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.primary}
                    onChange={(e) => setFormData({ ...formData, primary: e.target.value })}
                    className="w-16 h-16 rounded-lg border border-primary/10 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.primary}
                    onChange={(e) => setFormData({ ...formData, primary: e.target.value })}
                    placeholder="#000000"
                    className="flex-1 px-4 py-3 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>

              {/* Secondary Color */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Secondary Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.secondary}
                    onChange={(e) => setFormData({ ...formData, secondary: e.target.value })}
                    className="w-16 h-16 rounded-lg border border-primary/10 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.secondary}
                    onChange={(e) => setFormData({ ...formData, secondary: e.target.value })}
                    placeholder="#854836"
                    className="flex-1 px-4 py-3 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.accent}
                    onChange={(e) => setFormData({ ...formData, accent: e.target.value })}
                    className="w-16 h-16 rounded-lg border border-primary/10 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.accent}
                    onChange={(e) => setFormData({ ...formData, accent: e.target.value })}
                    placeholder="#FFB22C"
                    className="flex-1 px-4 py-3 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Background Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.background}
                    onChange={(e) => setFormData({ ...formData, background: e.target.value })}
                    className="w-16 h-16 rounded-lg border border-primary/10 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.background}
                    onChange={(e) => setFormData({ ...formData, background: e.target.value })}
                    placeholder="#F7F7F7"
                    className="flex-1 px-4 py-3 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>
            </div>

            {/* Live Preview */}
            <div className="bg-background rounded-lg border border-primary/10 p-6">
              <h3 className="text-sm font-semibold text-primary mb-4">Live Preview</h3>
              <div 
                className="rounded-lg p-6 border"
                style={{ 
                  backgroundColor: formData.background,
                  borderColor: formData.primary + '20'
                }}
              >
                <h4 
                  className="text-2xl font-bold mb-2 font-heading"
                  style={{ color: formData.primary }}
                >
                  Sample Heading
                </h4>
                <p 
                  className="text-sm mb-4 font-body"
                  style={{ color: formData.secondary }}
                >
                  This is how secondary text will look in your theme.
                </p>
                <button
                  className="px-4 py-2 rounded-lg font-semibold"
                  style={{ 
                    backgroundColor: formData.accent,
                    color: formData.primary
                  }}
                >
                  Sample Button
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-primary/10">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="px-6 py-3 text-sm font-medium text-primary bg-background hover:bg-primary/5 rounded-lg transition-all border border-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Icons.check size={20} />
                    <span>Update Template</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
