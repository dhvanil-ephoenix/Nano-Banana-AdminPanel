import { Timestamp } from 'firebase/firestore';
import { ImageMap } from './common.types';

export interface Subcategory {
  id: string;
  name: string;
  order: number;
  searchCount: number;
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
  createdAt: Timestamp;
  // Active/Inactive toggle
  isActive: boolean;
  // Soft delete fields
  isDeleted: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}

export interface Category {
  id: string;
  name: string;
  tags?: string[];
  image?: ImageMap;
  iconImage: string;
  order: number;
  defaultOrder?: number;
  shuffleLock?: boolean;
  searchCount: string | number;
  subcategories?: Subcategory[];
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
  createdAt: Timestamp;
  // Active/Inactive toggle
  isActive: boolean;
  // Soft delete fields
  isDeleted: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}

export interface CreateCategoryInput {
  name: string;
  tags?: string[];
  image?: ImageMap;
  iconImage?: string;
  order: number;
  defaultOrder?: number;
  shuffleLock?: boolean;
  searchCount?: string | number;
  createdBy: string;
  subcategories?: CreateSubcategoryInput[]; // Add subcategories array
}

export interface UpdateCategoryInput {
  name?: string;
  tags?: string[];
  image?: ImageMap;
  iconImage?: string;
  order?: number;
  defaultOrder?: number;
  shuffleLock?: boolean;
  searchCount?: string | number;
  updatedBy?: string;
  // Soft delete fields
  isDeleted?: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}

export interface CreateSubcategoryInput {
  name: string;
  order: number;
  searchCount?: number;
  createdBy: string;
}

export interface UpdateSubcategoryInput {
  name?: string;
  order?: number;
  searchCount?: number;
  updatedBy?: string;
  // Soft delete fields
  isDeleted?: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}
