import { Category } from './category.types';
import { Prompt } from './prompt.types';

// ============================================
// CACHE TYPES
// ============================================

/**
 * Shape of the data stored in VisualsContext cache.
 * Categories already include their subcategories array.
 */
export interface VisualsCache {
  /** Categories ordered by `order` asc, each with `subcategories` array ordered by `order` asc */
  categories: Category[];
  /** Flat list of all non-deleted prompts, ordered by `createdAt` desc */
  prompts: Prompt[];
  /** Date.now() value at the time of the last successful fetch — used for TTL checks */
  fetchedAt: number;
}

// ============================================
// CONTEXT TYPE
// ============================================

export interface VisualsContextType {
  /** Cached data, or null if never fetched or cleared */
  cache: VisualsCache | null;
  /** True while a Firestore fetch is in progress */
  loading: boolean;
  /** Error message from the last failed fetch, or null */
  error: string | null;
  /**
   * True if data is currently being served from cache (i.e. TTL has not expired).
   * False if data was just freshly fetched.
   */
  isCached: boolean;
  /**
   * Fetches data if not already cached or if TTL has expired.
   * Safe to call on every page visit — it won't re-fetch if valid cache exists.
   */
  fetchData: () => Promise<void>;
  /**
   * Forces a fresh Firestore fetch, ignoring cache and TTL.
   * Used by the manual Refresh button on the visualizer page.
   */
  refetch: () => Promise<void>;
  /** Clears the in-memory cache without re-fetching. */
  clearCache: () => void;
}

export interface PromptCategoriesFilterState {
  categoryIds: Set<string>;
  subcategoryIds: Set<string>;
  promptIds: Set<string>;
}

// ============================================
// REACT FLOW GRAPH TYPES
// ============================================

/** Node types used in the React Flow graph */
export type VisualsNodeType = 'category' | 'subcategory' | 'prompt' | 'tag';

/** Data attached to a Category node's `data` prop */
export interface CategoryNodeData {
  id: string;
  name: string;
  iconImage: string;
  isActive: boolean;
  subcategoryCount: number;
  promptCount: number;
  /** Controlled by the expand/collapse button on the node itself */
  isExpanded: boolean;
  /** Callback fired when user clicks the expand/collapse button */
  onToggleExpand: (categoryId: string) => void;
}

/** Data attached to a Subcategory node's `data` prop */
export interface SubcategoryNodeData {
  id: string;
  name: string;
  isActive: boolean;
  promptCount: number;
  isExpanded: boolean;
  onToggleExpand: (subCategoryId: string) => void;
}

/** Data attached to a Prompt node's `data` prop */
export interface PromptNodeData {
  id: string;
  title: string;
  url: string;
  isTrending: boolean;
  tags: string[];
  likesCount: number;
  searchCount: number;
}

/** Data attached to a Tag node's `data` prop */
export interface TagNodeData {
  id: string;
  label: string;
  isUnique: boolean;
  promptCount: number;
  parentId?: string;
  parentType?: 'category' | 'prompt';
}
