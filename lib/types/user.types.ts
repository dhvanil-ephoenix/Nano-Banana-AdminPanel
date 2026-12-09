import { Timestamp } from 'firebase/firestore';
import { ImageMap } from './common.types';

// Notification preferences (Flattened for performance)
export interface NotificationPreferences {
  imageGeneration: boolean; // Enable/disable notifications after image generation
  contentUpdate: boolean;    // Enable/disable notifications for new prompts/categories
  updatedAt?: Timestamp;
  [key: string]: any; // Index signature for compatibility
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  imageGeneration: true,
  contentUpdate: true,
};

export interface User {
  id: string;
  createdAt: Timestamp;
  createdBy?: string; // User ID of who created this user
  email: string;
  language: string;
  lastLogin: Timestamp;
  name: string;
  image?: ImageMap;
  photoURL: string;
  provider: string;
  role: string; // 'user' or 'admin'
  password?: string; // Hashed password (optional for backward compatibility)

  // Generation tracking fields
  generatedCount: number; // Total images generated (lifetime)
  currentPeriodCount: number; // Count for current subscription period
  lastResetDate: Timestamp; // When the count was last reset
  
  // Weekly tracking (New)
  weeklyGenerationCount: number;
  lastWeeklyResetDate: Timestamp;

  // Top-up tracking (New)
  topupRemainingCount: number;
  topupLinkedSubscriptionId?: string;

  // Bonus fields
  bonusImage?: number;
  bonusImageCount?: number;
  hasReceivedReviewBonus?: boolean;

  // Liked Prompts
  likedPromptIds?: string[];

  // Location
  country: string;

  // Soft delete fields
  isDeleted: boolean; // false by default
  deletedAt?: Timestamp; // When the user was deleted
  deletedBy?: string | { id: string; name: string; email: string }; // User ID or user info of who deleted this user

  // Notification preferences
  notificationPreferences?: NotificationPreferences;

  // Test user flag - excluded from all pages when Test Mode is off
  isTestUser?: boolean;
}

export interface CreateUserInput {
  email: string;
  language: string;
  name: string;
  image?: ImageMap;
  photoURL?: string;
  provider: string;
  role?: string; // Optional, defaults to 'user'
  password?: string; // Plain password (will be hashed before saving)
  confirmPassword?: string; // For validation only (not saved)
  generatedCount?: number; // Optional, defaults to 0
  currentPeriodCount?: number; // Optional, defaults to 0
  weeklyGenerationCount?: number; // Optional, defaults to 0
  topupRemainingCount?: number; // Optional, defaults to 0
  bonusImage?: number;
  bonusImageCount?: number;
  hasReceivedReviewBonus?: boolean;
  likedPromptIds?: string[];
  country?: string;
  isTestUser?: boolean;
}

export interface UpdateUserInput {
  email?: string;
  language?: string;
  name?: string;
  image?: ImageMap;
  photoURL?: string;
  provider?: string;
  role?: string;
  password?: string; // Plain password (will be hashed before saving)
  confirmPassword?: string; // For validation only (not saved)
  generatedCount?: number;
  currentPeriodCount?: number;
  lastResetDate?: Timestamp;
  weeklyGenerationCount?: number;
  lastWeeklyResetDate?: Timestamp;
  topupRemainingCount?: number;
  topupLinkedSubscriptionId?: string;
  bonusImage?: number;
  bonusImageCount?: number;
  hasReceivedReviewBonus?: boolean;
  likedPromptIds?: string[];
  country?: string;

  // Soft delete fields
  isDeleted?: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string | { id: string; name: string; email: string };

  isTestUser?: boolean;
}

// ============================================
// LOGIN HISTORY TYPES (Subcollection)
// ============================================

/**
 * Device information captured during login
 */
export interface DeviceInfo {
  model: string;      // Device model (e.g., "iPhone 14 Pro", "Samsung Galaxy S23")
  os: string;         // Operating system (e.g., "iOS 16.5", "Android 13")
  appVersion: string; // App version (e.g., "1.2.0")
}

/**
 * Login history record stored in subcollection
 * Path: users/{userId}/loginHistory/{loginId}
 */
export interface LoginHistory {
  id: string;              // Auto-generated document ID
  loginTime: Timestamp;    // When the user logged in
  deviceInfo: DeviceInfo;  // Device information
  deviceId: string;        // Unique device identifier
}

/**
 * Input for creating a new login history record
 */
export interface CreateLoginHistoryInput {
  deviceInfo: DeviceInfo;
  deviceId: string;
}
