import { AlbumImage } from '../types/album.types';

export type ExportFormat = 'csv' | 'json';

interface ExportData {
    images: AlbumImage[];
}

export const exportAlbum = (format: ExportFormat, data: ExportData) => {
    const { images } = data;

    if (format === 'json') {
        const jsonString = JSON.stringify(images, null, 2);
        downloadFile(jsonString, 'album-export.json', 'application/json');
    } else if (format === 'csv') {
        const headers = ['ID', 'Name', 'URL', 'Size (Bytes)', 'Description', 'Tags', 'Uploaded At', 'Uploaded By'];
        const rows = images.map((img) => [
            img.id,
            img.name,
            img.url,
            img.size,
            img.description || '',
            img.tags ? img.tags.join('; ') : '',
            img.uploadedAt instanceof Date ? img.uploadedAt.toISOString() : (img.uploadedAt as any)?.toDate?.()?.toISOString() || '',
            img.uploadedBy,
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
        ].join('\n');

        downloadFile(csvContent, 'album-export.csv', 'text/csv');
    }
};

const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement('a');
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
};
