import { NotificationTemplate } from '@/lib/types/notification.types';
import { User } from '@/lib/types/user.types';

export type ExportFormat = 'csv' | 'json';

interface ExportOptions {
  templates: NotificationTemplate[];
  userCache: Record<string, User>;
  formatTimestamp: (timestamp: any) => string | null;
}

export function exportTemplates(format: ExportFormat, options: ExportOptions) {
  const { templates, userCache, formatTimestamp } = options;

  const templatesData = templates.map(template => {
    const createdByUser = userCache[template.createdBy];
    const updatedByUser = template.updatedBy ? userCache[template.updatedBy] : null;
    const deletedByUser = template.deletedBy ? userCache[template.deletedBy] : null;

    return {
      name: template.name,
      type: template.type,
      title: template.title,
      body: template.body,
      description: template.description,
      icon: template.icon,
      order: template.order,
      fieldsCount: template.fields.length,
      isActive: template.isActive,
      createdBy: createdByUser?.name || 'Unknown',
      createdByEmail: createdByUser?.email || '',
      createdAt: formatTimestamp(template.createdAt) || '',
      updatedBy: updatedByUser?.name || 'Not updated',
      updatedByEmail: updatedByUser?.email || '',
      updatedAt: template.updatedAt ? formatTimestamp(template.updatedAt) || '' : '',
      deletedBy: deletedByUser?.name || 'Unknown',
      deletedByEmail: deletedByUser?.email || '',
      deletedAt: formatTimestamp(template.deletedAt) || '',
    };
  });

  if (format === 'csv') {
    // Export as CSV
    const headers = [
      'Name',
      'Type',
      'Title',
      'Body',
      'Description',
      'Icon',
      'Order',
      'Fields Count',
      'Is Active',
      'Created By',
      'Created By Email',
      'Created At',
      'Updated By',
      'Updated By Email',
      'Updated At',
      'Deleted By',
      'Deleted By Email',
      'Deleted At',
    ];
    
    const csvContent = [
      headers.join(','),
      ...templatesData.map(row => 
        [
          row.name,
          row.type,
          row.title,
          row.body,
          row.description,
          row.icon,
          row.order,
          row.fieldsCount,
          row.isActive,
          row.createdBy,
          row.createdByEmail,
          row.createdAt,
          row.updatedBy,
          row.updatedByEmail,
          row.updatedAt,
          row.deletedBy,
          row.deletedByEmail,
          row.deletedAt,
        ]
          .map(val => `"${String(val).replace(/"/g, '""')}"`)
          .join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deleted-templates-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  } else {
    // Export as JSON
    const blob = new Blob([JSON.stringify(templatesData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deleted-templates-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
