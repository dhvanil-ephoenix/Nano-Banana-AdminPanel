'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { createNotificationTemplate } from '@/lib/services/notification-template.service';

export default function AddTemplatePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    type: 'general',
    title: '',
    body: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [copiedVariable, setCopiedVariable] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('You must be logged in to create templates', 'error');
      return;
    }

    try {
      setSaving(true);
      
      // Determine fields based on template type
      let fields: any[] = [];
      
      if (formData.type === 'general') {
        fields = [
          { name: 'message', label: 'Message', type: 'textarea', required: true, placeholder: 'Enter your custom message' },
        ];
      } else if (formData.type === 'new_prompt') {
        fields = [
          { name: 'promptId', label: 'Prompt ID', type: 'text', required: true, placeholder: 'Auto-filled from selection' },
          { name: 'promptTitle', label: 'Prompt Title', type: 'text', required: true, placeholder: 'Auto-filled from selection' },
          { name: 'promptImageUrl', label: 'Prompt Image URL', type: 'text', required: false, placeholder: 'Auto-filled from selection' },
          { name: 'categoryName', label: 'Category Name', type: 'text', required: true, placeholder: 'Auto-filled from selection' },
        ];
      } else if (formData.type === 'new_category') {
        fields = [
          { name: 'categoryId', label: 'Category ID', type: 'text', required: true, placeholder: 'Auto-filled from selection' },
          { name: 'categoryName', label: 'Category Name', type: 'text', required: true, placeholder: 'Auto-filled from selection' },
          { name: 'categoryIcon', label: 'Category Icon', type: 'text', required: false, placeholder: 'Auto-filled from selection' },
        ];
      }
      
      const templateData = {
        name: formData.name,
        type: formData.type as 'general' | 'new_prompt' | 'new_category',
        title: formData.title,
        body: formData.body,
        description: formData.description,
        fields,
      };
      
      await createNotificationTemplate(templateData, user.id);
      
      showToast('Template created successfully', 'success');
      router.push('/templates');
    } catch (error: any) {
      console.error('Error creating template:', error);
      showToast(error.message || 'Failed to create template', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push('/templates');
  };

  // Get available variables based on template type
  const getAvailableVariables = () => {
    switch (formData.type) {
      case 'general':
        return [
          { name: 'message', description: 'Your custom message content' },
        ];
      case 'new_prompt':
        return [
          { name: 'promptId', description: 'The unique ID of the prompt' },
          { name: 'promptTitle', description: 'The title of the prompt' },
          { name: 'promptImageUrl', description: 'The image URL of the prompt' },
          { name: 'categoryName', description: 'The category name of the prompt' },
        ];
      case 'new_category':
        return [
          { name: 'categoryId', description: 'The unique ID of the category' },
          { name: 'categoryName', description: 'The name of the category' },
          { name: 'categoryIcon', description: 'The icon image URL of the category' },
        ];
      default:
        return [];
    }
  };

  const availableVariables = getAvailableVariables();

  return (
    <AdminLayout>
      <div className="w-full">
        {/* Breadcrumbs */}
        <Breadcrumbs 
          items={[
            { label: 'Templates', href: '/templates' },
            { label: 'Add Template' }
          ]} 
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Templates</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Add New Template
          </h1>
          <p className="text-secondary mt-2 font-body">
            Create a new notification template
          </p>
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

              {/* Template Type */}
              <div>
                <label className="block text-sm font-semibold text-primary font-body mb-2">
                  Template Type <span className="text-secondary-500">*</span>
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  <option value="general">General</option>
                  <option value="new_prompt">New Prompt</option>
                  <option value="new_category">New Category</option>
                </select>
              </div>
            </div>

            {/* Available Variables Section */}
            <div className="bg-background rounded-lg border border-primary/10 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icons.code size={20} className="text-accent" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-primary font-heading">
                    Available Variables for {formData.type === 'general' ? 'General' : formData.type === 'new_prompt' ? 'New Prompt' : 'New Category'} Template
                  </h3>
                  <p className="text-xs text-secondary mt-1">
                    Copy and paste these variables into your title or body
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {availableVariables.map((variable) => (
                  <div
                    key={variable.name}
                    className="bg-white rounded-lg p-4 border border-primary/10 hover:border-accent/30 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <code className="text-xs font-mono font-semibold text-primary bg-accent/10 px-2 py-1 rounded">
                            {'{{'}{variable.name}{'}}'}
                          </code>
                        </div>
                        <p className="text-xs text-secondary leading-relaxed">
                          {variable.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`{{${variable.name}}}`);
                          setCopiedVariable(variable.name);
                          showToast('Copied to clipboard!', 'success');
                          setTimeout(() => setCopiedVariable(null), 2000);
                        }}
                        className={`p-2 rounded-md transition-all ${
                          copiedVariable === variable.name
                            ? 'text-accent-600 bg-accent-100'
                            : 'text-secondary hover:text-accent hover:bg-accent/10 opacity-0 group-hover:opacity-100'
                        }`}
                        title="Copy variable"
                      >
                        {copiedVariable === variable.name ? (
                          <Icons.check size={14} />
                        ) : (
                          <Icons.copy size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-accent/5 rounded-lg border border-accent/10">
                <p className="text-xs text-secondary">
                  <span className="font-semibold text-primary">Tip:</span> Wrap variable names with double curly braces like this: <code className="text-accent font-mono">{'{{'} variableName {'}}'}  </code>
                </p>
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
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Icons.check size={20} />
                    <span>Create Template</span>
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
