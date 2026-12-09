import { Timestamp } from 'firebase/firestore';
import { ImageMap } from './common.types';
import { ModelConfig } from './app-settings.types';

export interface CustomField {
  name: string;
  defaultValue: string;
}

// ─────────────────────────────────────────────
// Dynamic Parameter Metadata Schema (v2)
// ─────────────────────────────────────────────

/** The three parameter source/input types */
export type ParameterType = 'collection' | 'dropdown' | 'manual';



/** What to do when a Collection match is not found */
export type FallbackType = 'dropdown' | 'manual';

export type DataType = 'string' | 'number' | 'boolean' | 'array' | 'color';

/**
 * A map of { promptVariable: valueToInject }
 * e.g., { "background_color": "#ffffff", "dimensions_width": 600, "is_portrait": true }
 */
export interface InjectFields {
  [variableName: string]: any;
}

/**
 * One option inside a Collection or Dropdown parameter.
 * - Collection: matchValue is compared to the user's profile field value
 * - Dropdown: value/label are shown to the user in a <select>
 */
export interface ParameterOption {
  /** For Collection type: the user profile value to compare against */
  matchValue?: any;
  /** For Dropdown type: internal identifier for this option */
  value?: string;
  /** For Dropdown type: user-facing label shown in the dropdown */
  label?: string;
  /** Variables to inject into the prompt when this option is matched/selected */
  injectFields: InjectFields;
}

/**
 * A single dynamic parameter that controls one or more {{variables}} in the prompt.
 */
export interface PromptParameter {
  /** collection | dropdown | manual */
  type: ParameterType;
  /** Human-readable label. Shown to the user on mobile for dropdown/manual. Admin-only for collection. */
  label: string;
  /**
   * For Collection only: the Firestore collection name to read the profile key from.
   * e.g., "users". Selected by the admin from COLLECTION_REGISTRY.
   */
  collection?: string;
  /**
   * For Collection and Dropdown: the list of {{variable}} names this parameter controls.
   * Each option's injectFields keys must match these targets.
   */
  targets?: string[];

  /**
   * For Collection type: the data type for the matchValue. Default is 'string'.
   */
  matchType?: DataType;

  /**
   * Defines the data type for each target variable.
   * e.g. { "count": "number", "background": "color" }. Default is 'string' for missing keys.
   */
  targetTypes?: Record<string, DataType>;

  /**
   * For Collection only: the exact field name on the user's Firestore document to read.
   * e.g., "country", "age", "gender"
   */
  profileKey?: string;
  /**
   * For Collection only: what to render if no option matches the user's profile value.
   * "dropdown" shows the options as a select. "manual" shows a free-text box.
   */
  fallback?: FallbackType;

  /**
   * For Manual only: map of { promptVariable: placeholderText }
   */
  placeholders?: Record<string, string>;
  /**
   * For Collection and Dropdown: the list of match/select options.
   */
  options?: ParameterOption[];
}

/**
 * The v2 Dynamic Parameter Metadata Schema stored in Firestore.
 */
export interface PromptMetadataV2 {
  data: PromptParameter[];
}

/**
 * v1 legacy flat-row metadata format (still supported for backward compatibility).
 */
export interface PromptMetadataV1 {
  version?: 1;
  data: Record<string, string | string[]>[];
}

/**
 * Union type representing both supported metadata versions.
 * Use isMetadataV2() helper to narrow the type.
 */
export type PromptMetadata = PromptMetadataV1 | PromptMetadataV2;

/** Type guard to check if metadata is the new v2 format */
export function isMetadataV2(metadata: PromptMetadata): metadata is PromptMetadataV2 {
  return (metadata as PromptMetadataV2).data !== undefined;
}

// ─────────────────────────────────────────────
// Known user profile keys available for Collection parameters
// ─────────────────────────────────────────────

/**
 * Registry of all Firestore collections available for Collection-type parameters.
 * Each entry defines the collection name and the list of matchable fields on its documents,
 * derived from the actual TypeScript interfaces in lib/types/.
 */
export const COLLECTION_REGISTRY: {
  value: string;
  label: string;
  fields: { value: string; label: string }[];
}[] = [
    {
      value: 'users',
      label: 'Users',
      fields: [
        { value: 'country', label: 'Country (country)' },
        { value: 'language', label: 'Language (language)' },
        { value: 'role', label: 'Role (role)' },
        { value: 'provider', label: 'Auth Provider (provider)' }
      ],
    },
  ];


// ─────────────────────────────────────────────
// Core Firestore Document Types
// ─────────────────────────────────────────────

export interface FeaturedPrompt {
  id: string;
  title: string;
  image?: ImageMap;
  prompt: string;
  url: string;
  order: number; // Display order (lower = higher priority)
  imageRequirement: number; // -1: none, 0: optional, 1-4: required count
  tags: string[];
  isActive: boolean;
  likesCount: number;
  savesCount: number;
  searchCount: number;
  preferredModel?: ModelConfig;
  customFields?: CustomField[];
  useMetadata?: boolean;
  metadata?: Record<string, any>;
  enableComparison?: boolean;
  image2?: ImageMap;
  createdAt: Timestamp;
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
  isCategory?: boolean;
  categoryId?: string;
  // Soft delete fields
  isDeleted: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}

export interface CreateFeaturedPromptInput {
  title: string;
  image?: ImageMap;
  prompt: string;
  url?: string;
  order: number;
  imageRequirement?: number;
  tags?: string[];
  isActive?: boolean;
  likesCount?: number;
  savesCount?: number;
  searchCount?: number;
  preferredModel?: ModelConfig;
  customFields?: CustomField[];
  useMetadata?: boolean;
  metadata?: Record<string, any>;
  enableComparison?: boolean;
  image2?: ImageMap;
  createdBy: string;
  isCategory?: boolean;
  categoryId?: string;
}

export interface UpdateFeaturedPromptInput {
  title?: string;
  image?: ImageMap;
  prompt?: string;
  url?: string;
  order?: number;
  imageRequirement?: number;
  tags?: string[];
  isActive?: boolean;
  likesCount?: number;
  savesCount?: number;
  searchCount?: number;
  preferredModel?: ModelConfig;
  customFields?: CustomField[];
  useMetadata?: boolean;
  metadata?: Record<string, any> | null;
  enableComparison?: boolean;
  image2?: ImageMap;
  updatedBy?: string;
  // Soft delete fields
  isDeleted?: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
  isCategory?: boolean;
  categoryId?: string;
}
