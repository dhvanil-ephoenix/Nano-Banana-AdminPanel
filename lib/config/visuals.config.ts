/**
 * Visuals Section — Centralized Configuration
 *
 * All tunable values for the /visuals section live here.
 * Change TTL, layout, or node dimensions from this single file.
 */

export const VISUALS_CONFIG = {
  /**
   * Cache lifetime in milliseconds.
   * After this duration, the next visit will re-fetch fresh data from Firestore.
   * Default: 30 minutes
   */
  CACHE_TTL_MS: 30 * 60 * 1000,

  /**
   * React Flow layout direction.
   * 'TB' = Top-to-Bottom (traditional tree, good for narrow screens)
   * 'LR' = Left-to-Right (good for wide/ultrawide displays)
   */
  DEFAULT_LAYOUT_DIRECTION: 'TB' as 'TB' | 'LR',

  /**
   * Pixel spacing between nodes (passed to ELKjs).
   */
  NODE_SPACING: {
    /** Horizontal gap between sibling nodes on the same level */
    x: 120,
    /** Vertical gap between parent and child levels */
    y: 200,
  },

  /**
   * Visual dimensions for each node type.
   * These MUST match the fixed width/height used in the node components.
   * ELKjs needs exact sizes to compute non-overlapping layouts.
   */
  NODE_SIZES: {
    root: {
      width: 100,
      height: 100,
    },
    category: {
      width: 240,
      height: 110,
    },
    subcategory: {
      width: 190,
      height: 80,
    },
    prompt: { width: 170, height: 320 },
    /** Tag nodes (pills) - dynamic width is estimated in the layout engine */
    tag: { width: 140, height: 40 },
  },

  /**
   * Whether Prompt-level nodes are visible by default.
   * false = user must click "Expand" on a Category node to show its Prompts.
   * true  = all Prompts are visible immediately (may be slow with large datasets).
   */
  DEFAULT_EXPAND_PROMPTS: false,

  /**
   * MiniMap settings
   */
  MINIMAP: {
    nodeColor: {
      category: '#806eb5',    // accent color from design system
      subcategory: '#362e4d', // secondary color
      prompt: '#f3f0ff',      // primary color
      /** Colors for Tag Analysis */
      tag: {
        matched: '#806eb5', // Standard accent
        unique: '#ef4444',  // Red for "orphans"
      }
    },
    maskColor: 'rgba(249,249,251,0.7)', // background color at 70% opacity
  },
} as const;

/**
 * Helper — checks if a cached dataset has expired.
 * @param fetchedAt  Date.now() value stored when data was fetched
 */
export function isVisualsCacheExpired(fetchedAt: number): boolean {
  return Date.now() - fetchedAt > VISUALS_CONFIG.CACHE_TTL_MS;
}

/**
 * Helper — formats remaining TTL as a human-readable string, e.g. "28 min"
 * @param fetchedAt  Date.now() value stored when data was fetched
 */
export function getVisualsCacheRemainingLabel(fetchedAt: number): string {
  const remainingMs = VISUALS_CONFIG.CACHE_TTL_MS - (Date.now() - fetchedAt);
  if (remainingMs <= 0) return 'Expired';
  const totalSeconds = Math.floor(remainingMs / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  if (mins <= 0) {
    return `${secs}s`;
  }

  return `${mins}m ${secs}s`;
}
