import { AppSettingsActivity } from '@/lib/types/app-settings-activity.types';
import { ModelConfig } from '@/lib/types/app-settings.types';
import {
  getProviderLabel,
  getModelLabel,
} from '@/lib/constants/models';

export type ExportFormat = 'csv' | 'json';

interface ExportOptions {
  activities: AppSettingsActivity[];
  formatTimestamp: (timestamp: any) => string;
}

/**
 * Format value for export based on field type
 */
function formatValueForExport(value: any, field: string): string {
  if (value === null || value === undefined) {
    return '(empty)';
  }

  // Handle model configuration object
  if (field === 'defaultModel' && typeof value === 'object' && 'provider' in value && 'model' in value) {
    const model = value as ModelConfig;
    if (!model.provider || !model.model) {
      return '(empty)';
    }
    return `${getProviderLabel(model.provider)} - ${getModelLabel(model.provider, model.model)}`;
  }

  // Handle fallback model sequence array
  if (field === 'fallbackModelSequence' && Array.isArray(value)) {
    if (value.length === 0) {
      return '(empty)';
    }
    return value
      .map((m: ModelConfig) => `${getProviderLabel(m.provider)} - ${getModelLabel(m.provider, m.model)}`)
      .join(', ');
  }

  // Handle banner array
  if (field === 'banners' && Array.isArray(value)) {
    if (value.length === 0) {
      return '(empty)';
    }
    return `${value.length} banner${value.length !== 1 ? 's' : ''}`;
  }

  // Default: convert to string
  return String(value);
}

interface ExportOptions {
  activities: AppSettingsActivity[];
  formatTimestamp: (timestamp: any) => string;
}

/**
 * Export app settings activity to CSV or JSON
 */
export function exportAppSettingsActivity(
  format: ExportFormat,
  options: ExportOptions
): void {
  const { activities, formatTimestamp } = options;

  if (format === 'csv') {
    exportAsCSV(activities, formatTimestamp);
  } else if (format === 'json') {
    exportAsJSON(activities, formatTimestamp);
  }
}

/**
 * Export as CSV
 */
function exportAsCSV(
  activities: AppSettingsActivity[],
  formatTimestamp: (timestamp: any) => string
): void {
  // CSV Headers
  const headers = [
    'Timestamp',
    'Admin Name',
    'Admin Email',
    'Field Changed',
    'Old Value',
    'New Value',
  ];

  // CSV Rows
  const rows = activities.flatMap((activity) =>
    activity.changes.map((change) => [
      formatTimestamp(activity.timestamp),
      activity.adminName,
      activity.adminEmail,
      change.fieldLabel,
      formatValueForExport(change.oldValue, change.field),
      formatValueForExport(change.newValue, change.field),
    ])
  );

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  // Download
  downloadFile(
    csvContent,
    `app-settings-activity-${new Date().toISOString().split('T')[0]}.csv`,
    'text/csv'
  );
}

/**
 * Export as JSON
 */
function exportAsJSON(
  activities: AppSettingsActivity[],
  formatTimestamp: (timestamp: any) => string
): void {
  const jsonData = activities.map((activity) => ({
    timestamp: formatTimestamp(activity.timestamp),
    adminName: activity.adminName,
    adminEmail: activity.adminEmail,
    adminId: activity.adminId,
    changes: activity.changes.map((change) => ({
      field: change.field,
      fieldLabel: change.fieldLabel,
      oldValue: formatValueForExport(change.oldValue, change.field),
      newValue: formatValueForExport(change.newValue, change.field),
    })),
  }));

  const jsonContent = JSON.stringify(jsonData, null, 2);

  downloadFile(
    jsonContent,
    `app-settings-activity-${new Date().toISOString().split('T')[0]}.json`,
    'application/json'
  );
}

/**
 * Helper function to download file
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
