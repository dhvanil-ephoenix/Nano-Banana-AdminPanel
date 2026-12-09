import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { CDN_BASE_URL } from './image.utils';

// Initialize S3 Client
const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME!;
const THUMBNAIL_BUCKET_NAME = process.env.AWS_S3_THUMBNAIL_BUCKET_NAME;

// 1:1 Thumbnail sync constants matching sync-thumbnails.js
const TARGET_SIZE_KB = 100;
const INITIAL_QUALITY = 85;
const QUALITY_STEP_DOWN = 10;
const MIN_QUALITY_FLOOR = 60;
const ENABLE_DIMENSION_REDUCTION = true;
const MAX_DIMENSION = 720;
const ENABLE_RECURSIVE_COMPRESSION = false;
const SKIP_IF_LARGER_THAN_ORIGINAL = false;

/**
 * Upload file to S3
 */
export async function uploadToS3(
  file: Buffer,
  fileName: string,
  folder: string = 'prompts',
  contentType: string = 'image/jpeg',
  generateThumbnail: boolean = true,
  explicitKey?: string
): Promise<{ url: string; key: string }> {
  try {
    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = explicitKey || `${folder}/${timestamp}-${sanitizedFileName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: file,
      ContentType: contentType,
    });

    const uploadPromises = [s3Client.send(command)];

    if (generateThumbnail && THUMBNAIL_BUCKET_NAME && contentType.startsWith('image/') && !contentType.includes('svg')) {
      const ext = getFileExtension(fileName).toLowerCase();
      
      let currentQuality = INITIAL_QUALITY;
      let resizedBuffer!: Buffer;
      let compressedSize = 0;

      // Dimension reduction logic
      const metadata = await sharp(file).metadata();
      const width = metadata.width || 0;
      const height = metadata.height || 0;
      let resizeOptions: { width?: number; height?: number } = {};

      if (ENABLE_DIMENSION_REDUCTION && (width > MAX_DIMENSION || height > MAX_DIMENSION)) {
        const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
        resizeOptions = {
          width: Math.round(width * ratio),
          height: Math.round(height * ratio)
        };
      }

      while (true) {
        let sharpInstance = sharp(file).withMetadata(); // Preserve ICC color profiles

        if (ENABLE_DIMENSION_REDUCTION && (resizeOptions.width || resizeOptions.height)) {
          sharpInstance = sharpInstance.resize(resizeOptions.width, resizeOptions.height, {
            fit: 'inside',
            withoutEnlargement: true
          });
        }

        if (ext === 'png') {
          sharpInstance = sharpInstance.png({ quality: currentQuality, compressionLevel: 9 });
        } else if (ext === 'webp') {
          sharpInstance = sharpInstance.webp({ quality: currentQuality });
        } else if (ext === 'gif') {
          sharpInstance = sharpInstance.gif();
        } else {
          sharpInstance = sharpInstance.jpeg({ quality: currentQuality, progressive: true, chromaSubsampling: '4:4:4' });
        }

        resizedBuffer = await sharpInstance.toBuffer();
        compressedSize = resizedBuffer.length;

        // Check if we need to loop again
        const canReduceMore = (currentQuality - QUALITY_STEP_DOWN) >= MIN_QUALITY_FLOOR;
        const isStillTooBig = compressedSize > TARGET_SIZE_KB * 1024;

        if (ENABLE_RECURSIVE_COMPRESSION && ext !== 'gif' && isStillTooBig && canReduceMore) {
          const nextQuality = currentQuality - Math.max(1, QUALITY_STEP_DOWN);
          currentQuality = nextQuality;
        } else {
          break;
        }
      }

      // Sanity check: if processed image is larger than original, use original
      let finalBuffer = resizedBuffer;
      if (SKIP_IF_LARGER_THAN_ORIGINAL && compressedSize > file.length) {
        finalBuffer = file;
      }

      const thumbnailCommand = new PutObjectCommand({
        Bucket: THUMBNAIL_BUCKET_NAME,
        Key: key,
        Body: finalBuffer,
        ContentType: contentType,
      });

      uploadPromises.push(s3Client.send(thumbnailCommand));
    }

    await Promise.all(uploadPromises);
    
    return {
      url: `${CDN_BASE_URL}/${key}`,
      key: key
    };
  } catch (error) {
    console.error('Error uploading to S3:', error);
    throw new Error('Failed to upload file to S3');
  }
}

/**
 * Delete file from S3
 */
export async function deleteFromS3(fileUrl: string): Promise<void> {
  try {
    const url = new URL(fileUrl);
    const key = url.pathname.substring(1);

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const deletePromises = [s3Client.send(command)];

    if (THUMBNAIL_BUCKET_NAME) {
      const thumbCommand = new DeleteObjectCommand({
        Bucket: THUMBNAIL_BUCKET_NAME,
        Key: key,
      });
      deletePromises.push(s3Client.send(thumbCommand));
    }

    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error deleting from S3:', error);
    throw new Error('Failed to delete file from S3');
  }
}

/**
 * Get file extension
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

/**
 * Get content type from extension
 */
export function getContentType(filename: string): string {
  const ext = getFileExtension(filename).toLowerCase();
  const contentTypes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
  };
  return contentTypes[ext] || 'application/octet-stream';
}

/**
 * Validate image file
 */
export function isValidImageFile(filename: string): boolean {
  const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
  const ext = getFileExtension(filename).toLowerCase();
  return validExtensions.includes(ext);
}

/**
 * Validate file size
 */
export function isValidFileSize(size: number, maxSizeMB: number = 5): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return size <= maxSizeBytes;
}
