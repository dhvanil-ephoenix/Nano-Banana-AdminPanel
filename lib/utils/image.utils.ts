import { ImageMap } from '../types/common.types';

/**
 * CloudFront CDN base URL for S3 images
 */
export const CDN_BASE_URL = (
  process.env.NEXT_PUBLIC_CDN_BASE_URL ||
  process.env.NEXT_PUBLIC_CLOUDFRONT_URL ||
  'https://d2qpjqxyfvas5m.cloudfront.net'
).replace(/\/$/, '');

export const THUMBNAIL_CDN_URL = (
  process.env.NEXT_PUBLIC_THUMBNAIL_CDN_URL ||
  CDN_BASE_URL
).replace(/\/$/, '');

/**
 * Safely gets the image URL from an ImageMap structure.
 * 
 * Logic:
 * 1. If isS3 is true and key exists, build URL using CDN base and key.
 * 2. If isS3 is false, return the stored url field.
 * 3. Return empty string if imageMap is missing or invalid.
 * 
 * @param imageMap The image map from Firestore
 * @param size 'full' | 'thumb' to select which CDN to use
 * @returns Final URL to display
 */
export function getImageUrl(imageMap?: ImageMap | string | null, size: 'full' | 'thumb' = 'full'): string {
  if (!imageMap) return '';
  
  if (typeof imageMap === 'string') {
    return imageMap;
  }
  
  if (imageMap.isS3 && imageMap.key) {
    const baseUrl = size === 'thumb' ? THUMBNAIL_CDN_URL : CDN_BASE_URL;
    return `${baseUrl}/${imageMap.key.startsWith('/') ? imageMap.key.slice(1) : imageMap.key}`;
  }
  
  return imageMap.url || '';
}
