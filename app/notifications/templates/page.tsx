'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { getActiveNotificationTemplates, updateNotificationTemplate } from '@/lib/services/notification-template.service';
import { NotificationTemplate } from '@/lib/types/notification.types';

export default function NotificationTemplatesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [editForms, setEditForms] = useState<Record<string, { title: string; body: string; description: string }>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const fetchedTemplates = await getActiveNotificationTemplates();
      setTemplates(fetchedTemplates);
      
      // Initialize edit forms
      const forms: Record<string, { title: string; body: string; description: string }> = {};
      fetchedTemplates.forEach(template => {
        forms[template.id] = {
          title: template.title,
          body: template.body,
          description: template.description,
        };
      });
      setEditForms(forms);
    } catch (error) {
      console.error('Error loading templates:', error);
      showToast('Failed to load templates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (templateId: string) => {
    setEditingTemplateId(templateId);
  };

  const handleSave = async (templateId: string) => {
    if (!user) return;

    try {
      setSaving(true);

      await updateNotificationTemplate(
        templateId,
        {
          title: editForms[templateId].title,
          body: editForms[templateId].body,
          description: editForms[templateId].description,
        },
        user.id
      );

      showToast('Template updated successfully', 'success');
      setEditingTemplateId(null);
      loadTemplates();
    } catch (error: any) {
      console.error('Error updating template:', error);
      showToast(error.message || 'Failed to update template', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = (templateId: string) => {
    // Reset form to original values
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setEditForms(prev => ({
        ...prev,
        [templateId]: {
          title: template.title,
          body: template.body,
          description: template.description,
        }
      }));
    }
    setEditingTemplateId(null);
  };

  const handleBack = () => {
    router.push('/notifications');
  };

  const handleFieldChange = (templateId: string, field: string, value: string) => {
    setEditForms(prev => ({
      ...prev,
      [templateId]: {
        ...prev[templateId],
        [field]: value,
      }
    }));
  };

  const getIconComponent = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName] || Icons.bell;
    return IconComponent;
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
      <div className="w-full">
        {/* Breadcrumbs */}
        <Breadcrumbs 
          items={[
            { label: 'Notifications', href: '/notifications' },
            { label: 'Templates' }
          ]} 
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Notifications</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Notification Templates
          </h1>
          <p className="text-secondary mt-2 font-body">
            Manage notification templates and customize messages
          </p>
        </div>

        {/* Templates List */}
        <div className="space-y-6">
          {templates.map((template) => {
            const IconComponent = getIconComponent(template.icon);
            const isEditing = editingTemplateId === template.id;

            return (
              <div
                key={template.id}
                className="bg-white rounded-lg border border-primary/10 overflow-hidden"
              >
                {/* Template Header */}
                <div className="flex items-center justify-between p-6 border-b border-primary/10 bg-background">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                      <IconComponent size={20} className="text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary text-lg">{template.name}</h3>
                      <p className="text-xs text-secondary">Type: {template.type}</p>
                    </div>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => handleEdit(template.id)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary bg-white hover:bg-primary/5 rounded-lg transition-all border border-primary/10"
                    > 
                      <Icons.edit size={16} />
                      <span>Edit Template</span>
                    </button>
                  )}
                </div>

                {/* Template Content */}
                <div className="p-6">
                  {isEditing ? (
                    /* Edit Mode */
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold text-primary font-body mb-2">
                          Notification Title <span className="text-secondary-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={editForms[template.id]?.title || ''}
                          onChange={(e) => handleFieldChange(template.id, 'title', e.target.value)}
                          placeholder="Enter notification title..."
                          className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                        <p className="text-xs text-secondary mt-1">
                          Use {'{{'} variableName {'}}'} for dynamic content
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-primary font-body mb-2">
                          Notification Body <span className="text-secondary-500">*</span>
                        </label>
                        <textarea
                          value={editForms[template.id]?.body || ''}
                          onChange={(e) => handleFieldChange(template.id, 'body', e.target.value)}
                          placeholder="Enter notification body..."
                          rows={4}
                          className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                        <p className="text-xs text-secondary mt-1">
                          Use {'{{'} variableName {'}}'} for dynamic content
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-primary font-body mb-2">
                          Description <span className="text-secondary-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={editForms[template.id]?.description || ''}
                          onChange={(e) => handleFieldChange(template.id, 'description', e.target.value)}
                          placeholder="Enter template description..."
                          className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                        <p className="text-xs text-secondary mt-1">
                          Shown in template selection UI
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-end gap-3 pt-4 border-t border-primary/10">
                        <button
                          type="button"
                          onClick={() => handleCancel(template.id)}
                          disabled={saving}
                          className="px-6 py-3 text-sm font-medium text-primary bg-background hover:bg-primary/5 rounded-lg transition-all border border-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSave(template.id)}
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
                    </div>
                  ) : (
                    /* View Mode */
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                            Notification Title
                          </label>
                          <p className="text-sm text-primary font-medium bg-background px-4 py-3 rounded-lg border border-primary/10">
                            {template.title}
                          </p>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                            Description
                          </label>
                          <p className="text-sm text-primary font-medium bg-background px-4 py-3 rounded-lg border border-primary/10">
                            {template.description}
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                          Notification Body
                        </label>
                        <p className="text-sm text-primary bg-background px-4 py-3 rounded-lg border border-primary/10">
                          {template.body}
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                          Template Fields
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
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
