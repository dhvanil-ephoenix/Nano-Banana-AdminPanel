import { Timestamp } from 'firebase/firestore';
import { ImageMap } from './common.types';
import { ModelConfig } from './app-settings.types';
import { CustomField } from './featured-prompt.types';

export interface Prompt {
  id: string;
  title: string;
  image?: ImageMap;
  categoryId: string;
  subCategoryId: string;
  prompt: string;
  url: string;
  imageRequirement: number; // -1: none, 0: optional, 1-4: required count
  tags: string[];
  isTrending: boolean;
  likesCount: number;
  savesCount: number;
  searchCount: number;
  preferredModel?: ModelConfig;
  order?: {
    default: number;
    current: number;
  };
  shuffleLock?: boolean;
  customFields?: CustomField[];
  useMetadata?: boolean;
  metadata?: any;
  createdAt: Timestamp;
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
  // Soft delete fields
  isDeleted: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}

export interface CreatePromptInput {
  title: string;
  image?: ImageMap;
  categoryId: string;
  subCategoryId: string;
  prompt: string;
  url?: string;
  imageRequirement?: number; // -1: none, 0: optional, 1-4: required count
  tags?: string[];
  isTrending?: boolean;
  likesCount?: number;
  savesCount?: number;
  searchCount?: number;
  preferredModel?: ModelConfig;
  order?: {
    default: number;
    current: number;
  };
  shuffleLock?: boolean;
  customFields?: CustomField[];
  useMetadata?: boolean;
  metadata?: any;
  createdBy: string;
}

export interface UpdatePromptInput {
  title?: string;
  image?: ImageMap;
  categoryId?: string;
  subCategoryId?: string;
  prompt?: string;
  url?: string;
  imageRequirement?: number; // -1: none, 0: optional, 1-4: required count
  tags?: string[];
  isTrending?: boolean;
  likesCount?: number;
  savesCount?: number;
  searchCount?: number;
  preferredModel?: ModelConfig;
  order?: {
    default: number;
    current: number;
  };
  shuffleLock?: boolean;
  customFields?: CustomField[];
  useMetadata?: boolean;
  metadata?: any;
  updatedBy?: string;
  // Soft delete fields
  isDeleted?: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}
