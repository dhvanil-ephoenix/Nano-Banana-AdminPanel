import { AppSettings } from '@/lib/types/app-settings.types';

export type ExportFormat = 'csv' | 'json';

/**
 * Export app settings to CSV or JSON
 */
export function exportAppSettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    exportAsCSV(settings);
  } else if (format === 'json') {
    exportAsJSON(settings);
  }
}

/**
 * Export as CSV
 */
function exportAsCSV(settings: AppSettings): void {
  const headers = ['Field', 'Value'];

  const defaultModelLabel = settings.defaultModel?.provider && settings.defaultModel?.model
    ? `${settings.defaultModel.provider} - ${settings.defaultModel.model}`
    : '(empty)';
  const fallbackSequence = settings.fallbackModelSequence?.map(m => 
    `${m.provider} - ${m.model}`
  ).join('; ') || '(empty)';

  const rows = [
    ['Minimum Version', settings.minimumVersion],
    ['Live Version', settings.liveVersion],
    ['Max Accounts Per Device', String(settings.maxAccountsPerDevice)],
    ['Default Model', defaultModelLabel],
    ['Force Default Model', settings.forceDefaultModel ? 'Enabled' : 'Disabled'],
    ['Fallback Model Sequence', fallbackSequence],
    ['Supported Languages', settings.languagesSupported.join(', ')],
    ['Privacy Policy URL', settings.privacyPolicy || '(empty)'],
    ['Terms & Conditions URL', settings.terms || '(empty)'],
    ['Premium Terms URL', settings.premiumTerms || '(empty)'],
    ['Delete Account Request URL', settings.deleteAccountReq || '(empty)'],
    ['Google Review Version', settings.googleReview?.googleReviewVersion || '1.0.0'],
    ['Google Review Version Code', settings.googleReview?.googleReviewVersionCode || '1'],
    ['Image Generation Endpoint', settings.imageConfig?.imageGenerationEndpoint || '(empty)'],
    ['Image Generation API Doc', settings.imageConfig?.imageGenerationApiDoc || '(empty)'],
    ['API Prefix', settings.imageConfig?.apiPrefix || '(empty)'],
    ['API Version', settings.imageConfig?.apiVersion || '(empty)'],
    ['Banner Prompts', `${settings.banners?.length || 0} prompt${settings.banners?.length !== 1 ? 's' : ''}`],
  ];

  // Add banner details
  if (settings.banners && settings.banners.length > 0) {
    settings.banners.forEach((banner, index) => {
      rows.push([`Banner ${index + 1} - Prompt ID`, banner.promptId]);
      rows.push([`Banner ${index + 1} - Order`, String(banner.order)]);
      rows.push([`Banner ${index + 1} - Image Key`, banner.image?.key || '(empty)']);
      rows.push([`Banner ${index + 1} - Image URL`, banner.image?.url || '(empty)']);
    });
  }

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  downloadFile(
    csvContent,
    `app-settings-${new Date().toISOString().split('T')[0]}.csv`,
    'text/csv'
  );
}

/**
 * Export as JSON
 */
function exportAsJSON(settings: AppSettings): void {
  const jsonData = {
    minimumVersion: settings.minimumVersion,
    liveVersion: settings.liveVersion,
    maxAccountsPerDevice: settings.maxAccountsPerDevice,
    defaultModel: settings.defaultModel,
    forceDefaultModel: settings.forceDefaultModel,
    fallbackModelSequence: settings.fallbackModelSequence || [],
    languagesSupported: settings.languagesSupported,
    privacyPolicy: settings.privacyPolicy,
    terms: settings.terms,
    premiumTerms: settings.premiumTerms,
    deleteAccountReq: settings.deleteAccountReq,
    googleReview: settings.googleReview,
    imageConfig: settings.imageConfig,
    banners: settings.banners || [],
    exportedAt: new Date().toISOString(),
  };

  const jsonContent = JSON.stringify(jsonData, null, 2);

  downloadFile(
    jsonContent,
    `app-settings-${new Date().toISOString().split('T')[0]}.json`,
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
