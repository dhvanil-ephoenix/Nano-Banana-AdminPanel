import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';

export type ExportFormat = 'csv' | 'json';

interface ExportOptions {
    groups: FeedbackGroup[];
    formatTimestamp: (timestamp: any) => string | null;
}

function generateTimestamp(): string {
    const now = new Date();
    return now.toISOString().replace(/[:.]/g, '_').slice(0, 19);
}

function escapeCSV(value: string | number | boolean): string {
    if (typeof value === 'number' || typeof value === 'boolean') return value.toString();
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

function exportToCSV(options: ExportOptions): void {
    const { groups, formatTimestamp } = options;
    const headers = ['ID', 'Name', 'Priority', 'Description', 'Created At', 'Deleted At'];

    const rows = groups.map(group => [
        group.id,
        escapeCSV(group.name),
        group.priority,
        escapeCSV(group.description || ''),
        formatTimestamp(group.createdAt) || 'N/A',
        formatTimestamp(group.deletedAt) || 'N/A',
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    downloadFile(csvContent, `feedback_groups_trash_${generateTimestamp()}.csv`, 'text/csv');
}

function exportToJSON(options: ExportOptions): void {
    const { groups, formatTimestamp } = options;
    const exportData = groups.map(group => ({
        id: group.id,
        name: group.name,
        priority: group.priority,
        description: group.description,
        createdAt: formatTimestamp(group.createdAt),
        deletedAt: formatTimestamp(group.deletedAt),
    }));

    const jsonContent = JSON.stringify({
        exportDate: new Date().toISOString(),
        totalGroups: groups.length,
        groups: exportData,
    }, null, 2);

    downloadFile(jsonContent, `feedback_groups_trash_${generateTimestamp()}.json`, 'application/json');
}

export function exportFeedbackGroups(format: ExportFormat, options: ExportOptions): void {
    if (format === 'csv') {
        exportToCSV(options);
    } else if (format === 'json') {
        exportToJSON(options);
    }
}
