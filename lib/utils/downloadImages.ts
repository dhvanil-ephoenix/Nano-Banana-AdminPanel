import JSZip from 'jszip';
import { TryPromptResult } from '@/lib/services/image-generation.service';

/**
 * Sanitize string for use in filename
 */
function sanitizeFilename(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 50); // Limit length
}

/**
 * Format current date and time for filename
 */
function getFormattedDateTime(): { date: string; time: string } {
  const now = new Date();
  
  // Format: YYYY-MM-DD
  const date = now.toISOString().split('T')[0];
  
  // Format: HH-MM-SS
  const time = now.toTimeString().split(' ')[0].replace(/:/g, '-');
  
  return { date, time };
}

/**
 * Download image from URL as blob using proxy API
 * Uses proxy to avoid CORS issues with S3
 */
async function downloadImage(url: string): Promise<Blob> {
  // Use proxy API to avoid CORS issues
  const proxyUrl = `/api/download-image?url=${encodeURIComponent(url)}`;
  
  const response = await fetch(proxyUrl);
  
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.statusText}`);
  }
  
  return await response.blob();
}

/**
 * Generate image filename
 * Format: {provider}_{model}_{processing_time}ms.png
 */
function generateImageFilename(result: TryPromptResult): string {
  const provider = result.provider.toLowerCase();
  const model = result.model.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const processingTime = result.processingTime || 0;
  
  return `${provider}_${model}_${processingTime}ms.png`;
}

/**
 * Generate ZIP filename
 * Format: {date}_{time}_{prompt_title}.zip
 */
function generateZipFilename(promptTitle?: string): string {
  const { date, time } = getFormattedDateTime();
  const sanitizedTitle = promptTitle 
    ? sanitizeFilename(promptTitle)
    : 'generated_images';
  
  return `${date}_${time}_${sanitizedTitle}.zip`;
}

/**
 * Download all successful images as a ZIP file
 */
export async function downloadImagesAsZip(
  results: TryPromptResult[],
  promptTitle?: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  try {
    // Filter only successful results with image URLs
    const successfulResults = results.filter(
      (r) => r.status === 'success' && r.imageUrl
    );

    if (successfulResults.length === 0) {
      throw new Error('No images to download');
    }

    // Create new ZIP instance
    const zip = new JSZip();

    // Download and add each image to ZIP
    for (let i = 0; i < successfulResults.length; i++) {
      const result = successfulResults[i];
      
      if (onProgress) {
        onProgress(i + 1, successfulResults.length);
      }

      try {
        // Download image
        const imageBlob = await downloadImage(result.imageUrl!);
        
        // Generate filename
        const filename = generateImageFilename(result);
        
        // Add to ZIP
        zip.file(filename, imageBlob);
      } catch (error) {
        console.error(`Failed to download image from ${result.provider}:`, error);
        // Continue with other images
      }
    }

    // Generate ZIP file
    const zipBlob = await zip.generateAsync({ 
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });

    // Generate ZIP filename
    const zipFilename = generateZipFilename(promptTitle);

    // Trigger download
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = zipFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error('Error creating ZIP:', error);
    throw error;
  }
}
