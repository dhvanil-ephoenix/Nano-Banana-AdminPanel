import { AppSettings } from '@/lib/types/app-settings.types';

export type ExportFormat = 'csv' | 'json';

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

/**
 * Export General Settings (Version + Languages)
 */
export function exportGeneralSettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    const headers = ['Field', 'Value'];
    const rows = [
      ['Minimum Version', settings.minimumVersion],
      ['Live Version', settings.liveVersion],
      ['Google Review Version', settings.googleReview?.googleReviewVersion || '1.0.0'],
      ['Google Review Version Code', settings.googleReview?.googleReviewVersionCode || '1'],
      ['Supported Languages', settings.languagesSupported.join(', ')],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    downloadFile(
      csvContent,
      `general-settings-${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv'
    );
  } else {
    const jsonData = {
      minimumVersion: settings.minimumVersion,
      liveVersion: settings.liveVersion,
      googleReview: settings.googleReview,
      languagesSupported: settings.languagesSupported,
      exportedAt: new Date().toISOString(),
    };

    downloadFile(
      JSON.stringify(jsonData, null, 2),
      `general-settings-${new Date().toISOString().split('T')[0]}.json`,
      'application/json'
    );
  }
}

/**
 * Export AI Models Settings
 */
export function exportModelsSettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    const headers = ['Field', 'Value'];
    const defaultModelLabel = settings.defaultModel?.provider && settings.defaultModel?.model
      ? `${settings.defaultModel.provider} - ${settings.defaultModel.model}`
      : '(empty)';
    const fallbackSequence = settings.fallbackModelSequence?.map(m => 
      `${m.provider} - ${m.model}`
    ).join('; ') || '(empty)';
    
    const rows = [
      ['Default Model Provider', settings.defaultModel?.provider || '(empty)'],
      ['Default Model Name', settings.defaultModel?.model || '(empty)'],
      ['Default Model Full', defaultModelLabel],
      ['Force Default Model', settings.forceDefaultModel ? 'Enabled' : 'Disabled'],
      ['Fallback Model Sequence', fallbackSequence],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    downloadFile(
      csvContent,
      `ai-models-settings-${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv'
    );
  } else {
    const jsonData = {
      defaultModel: settings.defaultModel,
      forceDefaultModel: settings.forceDefaultModel,
      fallbackModelSequence: settings.fallbackModelSequence || [],
      exportedAt: new Date().toISOString(),
    };

    downloadFile(
      JSON.stringify(jsonData, null, 2),
      `ai-models-settings-${new Date().toISOString().split('T')[0]}.json`,
      'application/json'
    );
  }
}

/**
 * Export Security Settings
 */
export function exportSecuritySettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    const headers = ['Field', 'Value'];
    const rows = [
      ['Max Accounts Per Device', String(settings.maxAccountsPerDevice)],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    downloadFile(
      csvContent,
      `security-settings-${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv'
    );
  } else {
    const jsonData = {
      maxAccountsPerDevice: settings.maxAccountsPerDevice,
      exportedAt: new Date().toISOString(),
    };

    downloadFile(
      JSON.stringify(jsonData, null, 2),
      `security-settings-${new Date().toISOString().split('T')[0]}.json`,
      'application/json'
    );
  }
}

/**
 * Export Content & Legal Settings
 */
export function exportContentSettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    const headers = ['Field', 'Value'];
    const rows = [
      ['Privacy Policy URL', settings.privacyPolicy || '(empty)'],
      ['Terms & Conditions URL', settings.terms || '(empty)'],
      ['Premium Terms URL', settings.premiumTerms || '(empty)'],
      ['Delete Account Request URL', settings.deleteAccountReq || '(empty)'],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    downloadFile(
      csvContent,
      `content-legal-settings-${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv'
    );
  } else {
    const jsonData = {
      privacyPolicy: settings.privacyPolicy,
      terms: settings.terms,
      premiumTerms: settings.premiumTerms || '',
      deleteAccountReq: settings.deleteAccountReq || '',
      exportedAt: new Date().toISOString(),
    };

    downloadFile(
      JSON.stringify(jsonData, null, 2),
      `content-legal-settings-${new Date().toISOString().split('T')[0]}.json`,
      'application/json'
    );
  }
}

/**
 * Export Banners Settings
 */
export function exportBannersSettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    const headers = ['Field', 'Value'];
    const rows = [
      ['Total Banners', `${settings.banners?.length || 0}`],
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
      `banners-settings-${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv'
    );
  } else {
    const jsonData = {
      banners: settings.banners || [],
      totalBanners: settings.banners?.length || 0,
      exportedAt: new Date().toISOString(),
    };

    downloadFile(
      JSON.stringify(jsonData, null, 2),
      `banners-settings-${new Date().toISOString().split('T')[0]}.json`,
      'application/json'
    );
  }
}

/**
 * Export Image Config Settings
 */
export function exportImageConfigSettings(
  format: ExportFormat,
  settings: AppSettings | null
): void {
  if (!settings) {
    console.error('No settings to export');
    return;
  }

  if (format === 'csv') {
    const headers = ['Field', 'Value'];
    const rows = [
      ['Image Generation Endpoint', settings.imageConfig?.imageGenerationEndpoint || '(empty)'],
      ['Image Generation API Doc', settings.imageConfig?.imageGenerationApiDoc || '(empty)'],
      ['API Prefix', settings.imageConfig?.apiPrefix || '(empty)'],
      ['API Version', settings.imageConfig?.apiVersion || '(empty)'],
    ];

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    downloadFile(
      csvContent,
      `image-config-settings-${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv'
    );
  } else {
    const jsonData = {
      imageConfig: settings.imageConfig,
      exportedAt: new Date().toISOString(),
    };

    downloadFile(
      JSON.stringify(jsonData, null, 2),
      `image-config-settings-${new Date().toISOString().split('T')[0]}.json`,
      'application/json'
    );
  }
}
