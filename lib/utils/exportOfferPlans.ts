import { OfferPlan } from '@/lib/types/offer-plan.types';

export type ExportFormat = 'csv' | 'json';

interface ExportOptions {
  plans: OfferPlan[];
  fetchUserName: (userId: string) => Promise<string>;
  formatTimestamp: (timestamp: any) => string | null;
}

function generateTimestamp(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}_${month}_${day}_${hours}_${minutes}_${seconds}`;
}

function escapeCSV(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return value.toString();
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  const stringValue = String(value);
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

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

async function exportToCSV(options: ExportOptions): Promise<void> {
  const { plans, fetchUserName, formatTimestamp } = options;

  const headers = [
    'ID',
    'Name',
    'Title',
    'Subtitle',
    'Button Text',
    'Badge Text',
    'Google Product ID',
    'Price',
    'Original Price',
    'Prompt Limit',
    'Features',
    'Status',
    'Time Limit (Hours)',
    'Show After',
    'Order',
    'Created By',
    'Created At',
    'Updated By',
    'Updated At',
  ];

  const rows = await Promise.all(
    plans.map(async (plan) => {
      const createdBy = await fetchUserName(plan.createdBy);
      const updatedBy = plan.updatedBy ? await fetchUserName(plan.updatedBy) : 'N/A';

      return [
        plan.id,
        escapeCSV(plan.name),
        escapeCSV(plan.title),
        escapeCSV(plan.subtitle),
        escapeCSV(plan.buttonText),
        escapeCSV(plan.badgeText),
        escapeCSV(plan.googleProductId),
        escapeCSV(plan.price),
        escapeCSV(plan.originalPrice),
        plan.promptLimit,
        escapeCSV((plan.features || []).join(', ')),
        escapeCSV(plan.status),
        plan.timeLimit?.toString() || '0',
        plan.showAfter?.toString() || '0',
        plan.order,
        escapeCSV(createdBy),
        formatTimestamp(plan.createdAt) || 'N/A',
        escapeCSV(updatedBy),
        formatTimestamp(plan.updatedAt) || 'N/A',
      ];
    })
  );

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const timestamp = generateTimestamp();
  downloadFile(csvContent, `offer_plans_export_${timestamp}.csv`, 'text/csv');
}

async function exportToJSON(options: ExportOptions): Promise<void> {
  const { plans, fetchUserName, formatTimestamp } = options;

  const exportData = await Promise.all(
    plans.map(async (plan) => ({
      ...plan,
      createdBy: {
        id: plan.createdBy,
        name: await fetchUserName(plan.createdBy),
      },
      createdAt: formatTimestamp(plan.createdAt),
      updatedBy: plan.updatedBy
        ? {
            id: plan.updatedBy,
            name: await fetchUserName(plan.updatedBy),
          }
        : null,
      updatedAt: formatTimestamp(plan.updatedAt) || null,
    }))
  );

  const jsonContent = JSON.stringify(
    {
      exportDate: new Date().toISOString(),
      totalPlans: plans.length,
      activePlans: plans.filter((p) => p.status === 'active').length,
      plans: exportData,
    },
    null,
    2
  );

  const timestamp = generateTimestamp();
  downloadFile(jsonContent, `offer_plans_export_${timestamp}.json`, 'application/json');
}

export async function exportOfferPlans(format: ExportFormat, options: ExportOptions): Promise<void> {
  if (format === 'csv') {
    await exportToCSV(options);
  } else if (format === 'json') {
    await exportToJSON(options);
  }
}
