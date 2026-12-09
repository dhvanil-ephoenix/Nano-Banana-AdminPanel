'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import { getNotificationTemplateById } from '@/lib/services/notification-template.service';
import { NotificationTemplate } from '@/lib/types/notification.types';

export default function ViewTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const templateId = params.id as string;
  const fromTrash = searchParams.get('from') === 'trash';
  const [template, setTemplate] = useState<NotificationTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      const found = await getNotificationTemplateById(templateId);
      
      if (found) {
        setTemplate(found);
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

  const handleBack = () => {
    router.push('/templates');
  };

  const handleEdit = () => {
    router.push(`/templates/${templateId}/edit`);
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
              { label: 'View Template' }
            ]} 
          />
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
            <div className="flex items-center gap-2">
              <Icons.alert size={20} className="text-secondary" />
              <p className="text-secondary font-body">{error || 'Template not found'}</p>
            </div>
          </div>
          <button
            onClick={handleBack}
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
            { label: 'View Template' }
          ]} 
        />

        {/* Page Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
            >
              <Icons.arrowLeft size={20} />
              <span className="font-body text-sm">Back to Templates</span>
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold text-primary font-heading">
                Template Details
              </h1>
              {(fromTrash || template.isDeleted) && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-secondary/20 text-secondary border border-secondary/30">
                  <Icons.trash size={16} className="mr-1.5" />
                  Deleted
                </span>
              )}
            </div>
            <p className="text-secondary mt-2 font-body">
              View notification template information
            </p>
          </div>
          {!fromTrash && !template.isDeleted && (
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
            >
              <Icons.edit size={20} />
              <span>Edit Template</span>
            </button>
          )}
        </div>

        {/* Template Details Card */}
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          {/* Template Header Section */}
          <div className="bg-background border-b border-primary/10 p-8">
            <div>
              <h2 className="text-2xl font-bold text-primary font-heading">{template.name}</h2>
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  fromTrash || template.isDeleted ? 'bg-secondary/20 text-secondary' : 'bg-accent/20 text-accent'
                }`}>
                  {template.type}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Information Section */}
          <div className="p-8">
            <h3 className="text-xl font-bold text-primary font-heading mb-6">
              Template Information
            </h3>
            
            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                  Template Name
                </label>
                <p className="text-sm text-primary font-medium bg-background px-4 py-3 rounded-lg border border-primary/10">
                  {template.name}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                  Template Type
                </label>
                <p className="text-sm text-primary font-medium bg-background px-4 py-3 rounded-lg border border-primary/10">
                  {template.type}
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                  Description
                </label>
                <p className="text-sm text-primary bg-background px-4 py-3 rounded-lg border border-primary/10">
                  {template.description}
                </p>
              </div>
            </div>

            {/* Notification Content */}
            <div className="space-y-6 mb-8">
              <div>
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                  Notification Title
                </label>
                <div className="bg-background px-4 py-3 rounded-lg border border-primary/10">
                  <p className="text-sm text-primary font-medium">{template.title}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-secondary mb-2 uppercase tracking-wide">
                  Notification Body
                </label>
                <div className="bg-background px-4 py-3 rounded-lg border border-primary/10">
                  <p className="text-sm text-primary whitespace-pre-wrap">{template.body}</p>
                </div>
              </div>
            </div>

            {/* Template Fields */}
            <div>
              <label className="block text-xs font-semibold text-secondary mb-3 uppercase tracking-wide">
                Template Fields ({template.fields.length})
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {template.fields.map((field) => (
                  <div
                    key={field.name}
                    className="bg-background px-4 py-3 rounded-lg border border-primary/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-primary">{field.label}</span>
                      {field.required && (
                        <span className="text-xs text-secondary-500 font-medium">Required</span>
                      )}
                    </div>
                    <p className="text-xs text-secondary">Field: {field.name}</p>
                    <p className="text-xs text-secondary">Type: {field.type}</p>
                    {field.placeholder && (
                      <p className="text-xs text-secondary mt-1">Placeholder: {field.placeholder}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
