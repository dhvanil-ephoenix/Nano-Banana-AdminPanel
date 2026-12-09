import { Timestamp } from 'firebase/firestore';
import { ImageMap } from './common.types';

export interface AlbumImage {
  id: string;
  image?: ImageMap;
  url?: string;         // S3 URL
  name: string;        // Original filename
  size: number;        // File size in bytes
  uploadedAt: Timestamp;
  uploadedBy: string;  // Admin user ID
  description?: string;
  tags?: string[];
}

export interface CreateAlbumImageInput {
  image?: ImageMap;
  url?: string;
  name: string;
  size: number;
  uploadedBy: string;
  description?: string;
  tags?: string[];
}
