'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { getActiveNotificationTemplates, updateNotificationTemplate } from '@/lib/services/notification-template.service';
import { NotificationTemplate } from '@/lib/types/notification.types';

export default function EditTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const templateId = params.id as string;
  const [template, setTemplate] = useState<NotificationTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    type: 'general',
    title: '',
    body: '',
    description: '',
  });

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      const templates = await getActiveNotificationTemplates();
      const found = templates.find(t => t.id === templateId);
      
      if (found) {
        setTemplate(found);
        setFormData({
          name: found.name,
          type: found.type,
          title: found.title,
          body: found.body,
          description: found.description,
        });
      } else {
        setError('Template not found');
      }
    } catch (err) {
      console.error('Error loading template:', err);
      setError('Failed to load template');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('You must be logged in to update templates', 'error');
      return;
    }

    try {
      setSaving(true);

      await updateNotificationTemplate(
        templateId,
        {
          name: formData.name,
          title: formData.title,
          body: formData.body,
          description: formData.description,
        },
        user.id
      );

      showToast('Template updated successfully', 'success');
      router.push(`/templates/${templateId}`);
    } catch (error: any) {
      console.error('Error updating template:', error);
      showToast(error.message || 'Failed to update template', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push(`/templates/${templateId}`);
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

  if (error || !template) {
    return (
      <AdminLayout>
        <div className="w-full">
          <Breadcrumbs 
            items={[
              { label: 'Templates', href: '/templates' },
              { label: 'Edit Template' }
            ]} 
          />
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
            <div className="flex items-center gap-2">
              <Icons.alert size={20} className="text-secondary" />
              <p className="text-secondary font-body">{error || 'Template not found'}</p>
            </div>
          </div>
          <button
            onClick={() => router.push('/templates')}
            className="mt-4 flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
          >
            <Icons.arrowLeft size={20} />
            <span>Back to Templates</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="w-full">
        {/* Breadcrumbs */}
        <Breadcrumbs 
          items={[
            { label: 'Templates', href: '/templates' },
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
            <span className="font-body text-sm">Back to Template Details</span>
          </button>
          <div>
            <h1 className="text-4xl font-bold text-primary font-heading">
              Edit Template
            </h1>
            <p className="text-secondary mt-1 font-body">
              Update notification template information
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-lg border border-primary/10 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Template Name */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Template Name <span className="text-secondary-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter template name..."
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {/* Template Type (Read-only) */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Template Type
                </label>
                <input
                  type="text"
                  value={template.type === 'general' ? 'General' : template.type === 'new_prompt' ? 'New Prompt' : 'New Category'}
                  disabled
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-secondary bg-background/50 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Notification Title */}
            <div>
              <label className="block text-sm font-semibold text-primary font-body mb-2">
                Notification Title <span className="text-secondary-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter notification title..."
                className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <p className="text-xs text-secondary mt-1">
                Use {'{{'} variableName {'}}'} for dynamic content
              </p>
            </div>

            {/* Notification Body */}
            <div>
              <label className="block text-sm font-semibold text-primary font-body mb-2">
                Notification Body <span className="text-secondary-500 font-normal text-xs ml-1">(Optional)</span>
              </label>
              <textarea
                name="body"
                value={formData.body}
                onChange={handleChange}
                rows={4}
                placeholder="Enter notification body (leave empty to let sender write a custom message)..."
                className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <p className="text-xs text-secondary mt-1">
                Use {'{{'} variableName {'}}'} for dynamic content. If left empty, sender can type a custom message.
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-primary font-body mb-2">
                Description <span className="text-secondary-500">*</span>
              </label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Enter template description..."
                className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <p className="text-xs text-secondary mt-1">
                Shown in template selection UI
              </p>
            </div>

            {/* Template Fields Info */}
            <div className="bg-background p-4 rounded-lg border border-primary/10">
              <label className="block text-xs font-semibold text-secondary mb-3 uppercase tracking-wide">
                Template Fields ({template.fields.length})
              </label>
              <div className="flex flex-wrap gap-2">
                {template.fields.map((field) => (
                  <span
                    key={field.name}
                    className="px-3 py-1.5 bg-accent/10 text-accent text-xs font-medium rounded-lg border border-accent/20"
                  >
                    {field.label} {field.required && '(required)'}
                  </span>
                ))}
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
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Icons.check size={20} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
