'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';

interface Field {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example: string;
  subFields?: Field[];
}

interface Collection {
  id: string;
  name: string;
  icon: any;
  description: string;
  firebaseCollection: string;
  fields: Field[];
  subCollections?: Collection[];
  isSubCollection?: boolean;
  docId?: string; // Optional specific document ID
}

const collections: Collection[] = [
  {
    id: 'users',
    name: 'Users',
    icon: Icons.users,
    description: 'Manage app users and their authentication data',
    firebaseCollection: 'users',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique user identifier', example: 'user_abc123' },
      { name: 'name', type: 'string', required: true, description: 'User full name', example: 'John Doe' },
      { name: 'email', type: 'string', required: true, description: 'User email address', example: 'john@example.com' },
      { name: 'provider', type: 'string', required: true, description: 'Auth provider (google/apple)', example: 'google' },
      { name: 'language', type: 'string', required: true, description: 'Preferred language code', example: 'en' },
      { name: 'photoURL', type: 'string', required: true, description: 'Profile photo URL', example: 'https://example.com/photo.jpg' },
      { name: 'role', type: 'string', required: true, description: 'User role (user/admin)', example: 'user' },
      {
        name: 'image', type: 'object', required: false, description: 'Structured image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'users/profile.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN or source URL', example: 'https://xxxxxxxxxx.cloudfront.net/users/profile.jpg' },
        ]
      },
      {
        name: 'notificationPreferences', type: 'object', required: false, description: 'User notification preferences (Flattened)', example: '{ imageGeneration, contentUpdate, updatedAt }', subFields: [
          { name: 'imageGeneration', type: 'boolean', required: true, description: 'Enable/disable image generation notifications', example: 'true' },
          { name: 'contentUpdate', type: 'boolean', required: true, description: 'Enable/disable new content notifications', example: 'true' },
          { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last preference update time', example: 'Timestamp.now()' },
        ]
      },
      { name: 'password', type: 'string', required: false, description: 'Hashed password (optional)', example: 'hashed_password_string' },
      { name: 'createdBy', type: 'string', required: false, description: 'Manual created user by User', example: 'user_abc123' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Account creation date', example: 'Timestamp.now()' },
      { name: 'lastLogin', type: 'Timestamp', required: true, description: 'Last login timestamp', example: 'Timestamp.now()' },
      { name: 'generatedCount', type: 'number', required: true, description: 'Total images generated (lifetime)', example: '150' },
      { name: 'currentPeriodCount', type: 'number', required: true, description: 'Images generated in current subscription period', example: '25' },
      { name: 'lastResetDate', type: 'Timestamp', required: true, description: 'When generation count was last reset', example: 'Timestamp.now()' },
      { name: 'weeklyGenerationCount', type: 'number', required: false, description: 'Images generated in current week', example: '3' },
      { name: 'lastWeeklyResetDate', type: 'Timestamp', required: false, description: 'When weekly count was last reset', example: 'Timestamp.now()' },
      { name: 'topupRemainingCount', type: 'number', required: false, description: 'Remaining topup prompts', example: '4' },
      { name: 'bonusImage', type: 'number', required: false, description: 'Number of bonus images awarded', example: '0' },
      { name: 'bonusImageCount', type: 'number', required: false, description: 'Total count of bonus images', example: '1' },
      { name: 'hasReceivedReviewBonus', type: 'boolean', required: false, description: 'Whether user received the review bonus', example: 'true' },
      { name: 'likedPromptIds', type: 'string[]', required: false, description: 'Array of prompt IDs liked by the user', example: '["prompt_123", "prompt_456"]' },
      { name: 'country', type: 'string', required: false, description: 'User country code', example: 'US' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When user was deleted', example: 'Timestamp.now()' },
      {
        name: 'deletedBy', type: 'string ', required: false, description: 'User ID or user info who deleted', example: 'user_abc123', subFields: [
          { name: 'id', type: 'string', required: true, description: 'User ID', example: 'user_123' },
          { name: 'name', type: 'string', required: true, description: 'User name', example: 'John Doe' },
          { name: 'email', type: 'string', required: true, description: 'User email', example: 'john@example.com' },
        ]
      },
    ],
    subCollections: [
      {
        id: 'user-login-history',
        name: 'User Login History',
        icon: Icons.clock,
        description: 'Track user login activity and device information (subcollection under users)',
        firebaseCollection: 'users/{userId}/loginHistory',
        fields: [
          { name: 'id', type: 'string', required: true, description: 'Unique login history ID', example: 'login_xyz789' },
          { name: 'loginTime', type: 'Timestamp', required: true, description: 'When the user logged in', example: 'Timestamp.now()' },
          { name: 'deviceId', type: 'string', required: true, description: 'Unique device identifier', example: 'device_abc123' },
          {
            name: 'deviceInfo', type: 'object', required: true, description: 'Device information', example: '{model, os, appVersion}', subFields: [
              { name: 'model', type: 'string', required: true, description: 'Device model', example: 'iPhone 14 Pro' },
              { name: 'os', type: 'string', required: true, description: 'Operating system', example: 'iOS 16.5' },
              { name: 'appVersion', type: 'string', required: true, description: 'App version', example: '1.2.0' },
            ]
          },
        ],
        isSubCollection: true,
      },
      {
        id: 'user-feedback-state',
        name: 'User Feedback State',
        icon: Icons.feedback,
        description: 'Per-user trigger state for dynamic feedback (subcollection under users). Mobile reads on startup to sync local cache, writes when feedback is shown.',
        firebaseCollection: 'users/{userId}/feedbackState/{typeId}',
        fields: [
          { name: 'typeId', type: 'string', required: true, description: 'The feedback type this state tracks (same as document ID)', example: 'type_xyz789' },
          { name: 'eventFireCount', type: 'number', required: true, description: 'How many times the trigger event fired for this user. Managed in local cache, synced to Firestore periodically.', example: '5' },
          { name: 'totalShownCount', type: 'number', required: true, description: 'How many times this feedback was shown to this user. Incremented atomically on each show.', example: '2' },
          { name: 'lastShownAt', type: 'Timestamp | null', required: true, description: 'When feedback was last shown. Used for cooldown check: if (now - lastShownAt) < cooldownHours → skip.', example: 'Timestamp.now()' },
          { name: 'updatedAt', type: 'Timestamp', required: true, description: 'Last write timestamp', example: 'Timestamp.now()' },
        ],
        isSubCollection: true,
      },
    ],
  },
  {
    id: 'prompts',
    name: 'Prompts',
    icon: Icons.wand,
    description: 'AI image generation prompts with metadata and engagement tracking',
    firebaseCollection: 'prompt',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique prompt ID', example: 'prompt_xyz789' },
      { name: 'title', type: 'string', required: true, description: 'Prompt title', example: 'Sunset Mountain' },
      { name: 'prompt', type: 'string', required: true, description: 'Full AI prompt text', example: 'A beautiful sunset over mountains' },
      { name: 'categoryId', type: 'string', required: true, description: 'Parent category ID', example: 'cat_001' },
      { name: 'subCategoryId', type: 'string', required: true, description: 'Subcategory ID', example: 'subcat_001' },
      { name: 'url', type: 'string', required: true, description: 'Legacy display URL (maintained for backward compatibility)', example: 'https://xxxxxxxxxx.cloudfront.net/image.jpg' },
      {
        name: 'image', type: 'object', required: false, description: 'Structured image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'prompts/xyz.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/prompts/xyz.jpg' },
        ]
      },
      { name: 'imageRequirement', type: 'number', required: true, description: 'Image requirement (-1: none, 0: optional, 1-4: required count)', example: '0' },
      { name: 'tags', type: 'string[]', required: true, description: 'Array of tags', example: '["nature", "sunset"]' },
      {
        name: 'order', type: 'object', required: true, description: 'Display priority order mapping', example: '{ default: 1, current: 5 }', subFields: [
          { name: 'default', type: 'number', required: true, description: 'Original 1-to-N chronological order', example: '1' },
          { name: 'current', type: 'number', required: true, description: 'Current dynamic/shuffled order used for display', example: '5' },
        ]
      },
      { name: 'shuffleLock', type: 'boolean', required: false, description: 'If true, prompt is excluded from global reshuffling', example: 'false' },
      { name: 'isTrending', type: 'boolean', required: true, description: 'Trending status', example: 'true' },
      { name: 'likesCount', type: 'number', required: true, description: 'Total likes count (auto-maintained)', example: '245' },
      { name: 'savesCount', type: 'number', required: true, description: 'Total saves count (auto-maintained)', example: '89' },
      { name: 'searchCount', type: 'number', required: true, description: 'Search count', example: '1200' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'user_abc123' },
      { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When prompt was deleted', example: 'Timestamp.now()' },
      {
        name: 'deletedBy', type: 'string ', required: false, description: 'User ID or user info who deleted', example: 'user_abc123', subFields: [
          { name: 'id', type: 'string', required: true, description: 'User ID', example: 'user_123' },
          { name: 'name', type: 'string', required: true, description: 'User name', example: 'John Doe' },
          { name: 'email', type: 'string', required: true, description: 'User email', example: 'john@example.com' },
        ]
      },
    ],
    subCollections: [
      {
        id: 'prompt-likes',
        name: 'Prompt Likes',
        icon: Icons.check,
        description: 'User likes for prompts (subcollection under each prompt)',
        firebaseCollection: 'prompt/{promptId}/likes/{userId}',
        fields: [
          { name: 'createdAt', type: 'Timestamp', required: true, description: 'Like timestamp', example: 'Timestamp.now()' },
        ],
        isSubCollection: true,
      },
      {
        id: 'prompt-saves',
        name: 'Prompt Saves',
        icon: Icons.bookmark,
        description: 'User saves for prompts (subcollection under each prompt)',
        firebaseCollection: 'prompt/{promptId}/saves/{userId}',
        fields: [
          { name: 'createdAt', type: 'Timestamp', required: true, description: 'Save timestamp', example: 'Timestamp.now()' },
        ],
        isSubCollection: true,
      },
    ],
  },
  {
    id: 'categories',
    name: 'Categories',
    icon: Icons.categories,
    description: 'Organize prompts into categories and subcategories',
    firebaseCollection: 'categories',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique category ID', example: 'cat_001' },
      { name: 'name', type: 'string', required: true, description: 'Category display name', example: 'Nature' },
      { name: 'iconImage', type: 'string', required: true, description: 'Legacy icon URL', example: 'https://xxxxxxxxxx.cloudfront.net/icon.png' },
      {
        name: 'image', type: 'object', required: false, description: 'Structured image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'categories/icon.png' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/categories/icon.png' },
        ]
      },
      { name: 'order', type: 'number', required: true, description: 'Display order (lower first)', example: '1' },
      { name: 'defaultOrder', type: 'number', required: false, description: 'Original order before shuffling', example: '1' },
      { name: 'shuffleLock', type: 'boolean', required: false, description: 'If true, category is excluded from shuffling', example: 'false' },
      { name: 'searchCount', type: 'string | number', required: true, description: 'Total searches in category', example: '150' },
      { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'user_abc123' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'isActive', type: 'boolean', required: true, description: 'Active/Inactive toggle status', example: 'true' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When category was deleted', example: 'Timestamp.now()' },
      {
        name: 'deletedBy', type: 'string ', required: false, description: 'User ID or user info who deleted', example: 'user_abc123', subFields: [
          { name: 'id', type: 'string', required: true, description: 'User ID', example: 'user_123' },
          { name: 'name', type: 'string', required: true, description: 'User name', example: 'John Doe' },
          { name: 'email', type: 'string', required: true, description: 'User email', example: 'john@example.com' },
        ]
      },
    ],
    subCollections: [
      {
        id: 'subcategories',
        name: 'Subcategories',
        icon: Icons.file,
        description: 'Sub-level categorization within categories (subcollection under each category)',
        firebaseCollection: 'categories/{categoryId}/subcategories',
        fields: [
          { name: 'id', type: 'string', required: true, description: 'Unique subcategory ID', example: 'subcat_001' },
          { name: 'name', type: 'string', required: true, description: 'Subcategory name', example: 'Mountains' },
          { name: 'order', type: 'number', required: true, description: 'Display order', example: '1' },
          { name: 'searchCount', type: 'number', required: true, description: 'Search count', example: '50' },
          { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'user_abc123' },
          { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
          { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'user_abc123' },
          { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
          { name: 'isActive', type: 'boolean', required: true, description: 'Active/Inactive toggle status', example: 'true' },
          { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
          { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When subcategory was deleted', example: 'Timestamp.now()' },
          {
            name: 'deletedBy', type: 'string ', required: false, description: 'User ID or user info who deleted', example: 'user_abc123', subFields: [
              { name: 'id', type: 'string', required: true, description: 'User ID', example: 'user_123' },
              { name: 'name', type: 'string', required: true, description: 'User name', example: 'John Doe' },
              { name: 'email', type: 'string', required: true, description: 'User email', example: 'john@example.com' },
            ]
          },
        ],
        isSubCollection: true,
      },
    ],
  },
  {
    id: 'albums',
    name: 'Albums',
    icon: Icons.bookImage,
    description: 'Manage test images for prompt testing and AI model validation',
    firebaseCollection: 'album',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique image ID', example: 'img_abc123' },
      { name: 'url', type: 'string', required: true, description: 'Legacy storage URL', example: 'https://xxxxxxxxxx.cloudfront.net/image.jpg' },
      {
        name: 'image', type: 'object', required: false, description: 'Structured image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'album/img.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/album/img.jpg' },
        ]
      },
      { name: 'name', type: 'string', required: true, description: 'Original filename', example: 'test_portrait.jpg' },
      { name: 'size', type: 'number', required: true, description: 'File size in bytes', example: '204800' },
      { name: 'description', type: 'string', required: false, description: 'Optional image description', example: 'Portrait for testing' },
      { name: 'tags', type: 'string[]', required: false, description: 'Array of search tags', example: '["portrait", "test"]' },
      { name: 'uploadedBy', type: 'string', required: true, description: 'Admin user ID who uploaded', example: 'admin_123' },
      { name: 'uploadedAt', type: 'Timestamp', required: true, description: 'Upload timestamp', example: 'Timestamp.now()' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'user-generations',
    name: 'User Generations',
    icon: Icons.gallery,
    description: 'Track user image generation history and usage',
    firebaseCollection: 'user_generations',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique generation ID', example: 'gen_abc123' },
      { name: 'userId', type: 'string', required: true, description: 'User ID reference', example: 'user_abc123' },
      { name: 'promptId', type: 'string', required: true, description: 'Prompt ID used', example: 'prompt_xyz789' },
      { name: 'promptText', type: 'string', required: true, description: 'Actual prompt text used', example: 'A beautiful sunset' },
      { name: 'imageUrl', type: 'string', required: true, description: 'Legacy generated image URL', example: 'https://xxxxxxxxxx.cloudfront.net/generated.jpg' },
      {
        name: 'image', type: 'object', required: false, description: 'Structured image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'generations/abc.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/generations/abc.jpg' },
        ]
      },
      { name: 'generationStatus', type: 'string', required: true, description: 'Status (pending/success/failed)', example: 'success' },
      { name: 'errorMessage', type: 'string', required: false, description: 'Error message if failed', example: '""' },
      {
        name: 'metadata', type: 'object', required: true, description: 'Detailed generation metadata', example: '{model, provider, type, ...}', subFields: [
          { name: 'model', type: 'string', required: true, description: 'AI model identifier', example: 'gemini-2.5-flash-image' },
          { name: 'provider', type: 'string', required: true, description: 'AI service provider', example: 'gemini' },
          { name: 'type', type: 'string', required: true, description: 'Generation type', example: 'image-to-image' },
          { name: 'processingTime', type: 'number', required: true, description: 'Internal processing time in ms', example: '13042' },
          { name: 'finishReason', type: 'string', required: true, description: 'Model termination reason', example: 'STOP' },
          { name: 'inputImagesCount', type: 'number', required: true, description: 'Number of input images used', example: '1' },
          { name: 'attemptNumber', type: 'number', required: true, description: 'Current attempt number', example: '1' },
          { name: 'totalAttempts', type: 'number', required: true, description: 'Maximum retry attempts', example: '3' },
        ]
      },
      { name: 'processingTime', type: 'number', required: false, description: 'Total generation processing time in ms', example: '13042' },
      { name: 'subscriptionId', type: 'string', required: false, description: 'Active subscription ID', example: 'rbOWlj9IbE4nrIag9SZv' },
      { name: 'planId', type: 'string', required: false, description: 'Plan ID used', example: 'j2gaMzrGD6om2BhJUmAK' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Generation timestamp', example: '18 February 2026 at 09:32:09 UTC+5:30' },
    ],
  },
  {
    id: 'subscription-plans',
    name: 'Subscription Plans',
    icon: Icons.subscriptionPlan,
    description: 'Manage subscription tiers and pricing',
    firebaseCollection: 'subscription_plans',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique plan ID', example: 'plan_premium' },
      { name: 'name', type: 'string', required: true, description: 'Plan name', example: 'Premium Plan' },
      { name: 'price', type: 'string', required: true, description: 'Plan price', example: '9.99' },
      { name: 'currency', type: 'string', required: true, description: 'Currency code', example: 'USD' },
      { name: 'durationDays', type: 'number', required: true, description: 'Plan duration in days', example: '30' },
      { name: 'generationLimit', type: 'number', required: true, description: 'Max generations allowed', example: '100' },
      { name: 'weeklyLimit', type: 'number', required: true, description: 'Max generations allowed per week', example: '23' },
      { name: 'features', type: 'string[]', required: true, description: 'Plan features list', example: '["HD Images", "No Ads"]' },
      { name: 'isActive', type: 'boolean', required: true, description: 'Plan visibility status', example: 'true' },
      { name: 'order', type: 'number', required: true, description: 'Display order', example: '1' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'user_abc123' },
      { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'user-subscriptions',
    name: 'User Subscriptions',
    icon: Icons.userSubscription,
    description: 'Track user subscription purchases',
    firebaseCollection: 'user_subscriptions',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique subscription ID', example: 'sub_abc123' },
      { name: 'userId', type: 'string', required: true, description: 'User ID reference', example: 'user_abc123' },
      { name: 'planId', type: 'string', required: true, description: 'Plan ID reference', example: 'plan_premium' },
      { name: 'startDate', type: 'Timestamp', required: true, description: 'Subscription start date', example: 'Timestamp.now()' },
      { name: 'endDate', type: 'Timestamp', required: true, description: 'Subscription end date', example: 'Timestamp.now()' },
      { name: 'isActive', type: 'boolean', required: false, description: 'Active status', example: 'true' },
      { name: 'paymentMethod', type: 'string', required: true, description: 'Payment method used', example: 'credit_card' },
      { name: 'transactionId', type: 'string', required: true, description: 'Payment transaction ID', example: 'txn_xyz789' },
    ],
  },
  {
    id: 'topup-plans',
    name: 'Topup Plans',
    icon: Icons.topupPlan,
    description: 'One-time prompt-limit boosts that users can purchase. Unlike subscription plans, topups are permanent (no expiry) and add a fixed number of extra prompts to the user\'s account.',
    firebaseCollection: 'topup_plans',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique topup plan ID', example: 'topup_starter' },
      { name: 'name', type: 'string', required: true, description: 'Plan display name', example: 'Starter Topup' },
      { name: 'price', type: 'string', required: true, description: 'Plan price', example: '49' },
      { name: 'currency', type: 'string', required: true, description: 'Currency code', example: 'INR' },
      { name: 'promptLimit', type: 'number', required: true, description: 'Number of extra prompts permanently added to the user\'s quota', example: '50' },
      { name: 'features', type: 'string[]', required: true, description: 'Plan feature highlights list', example: '["50 Extra Prompts", "No Expiry", "Instant Activation"]' },
      { name: 'isActive', type: 'boolean', required: true, description: 'Whether this plan is visible to users in the app', example: 'true' },
      { name: 'order', type: 'number', required: true, description: 'Display sort order (lower = shown first)', example: '1' },
      { name: 'googleProductId', type: 'string', required: false, description: 'Google Play in-app product ID for billing integration', example: 'com.example.app.topup.starter' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'Admin user ID who created the plan', example: 'user_abc123' },
      { name: 'updatedBy', type: 'string', required: false, description: 'Admin user ID who last updated the plan', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'user-topups',
    name: 'User Topups',
    icon: Icons.userTopup,
    description: 'Records of individual user topup purchases. Each document represents one successful one-time prompt-limit purchase. No expiry date - the boost is permanent.',
    firebaseCollection: 'user_topups',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique topup record ID', example: 'topup_abc123' },
      { name: 'userId', type: 'string', required: true, description: 'User ID who made the purchase', example: 'user_abc123' },
      { name: 'planId', type: 'string', required: true, description: 'Reference to the topup_plans document ID', example: 'topup_starter' },
      { name: 'purchaseDate', type: 'Timestamp', required: true, description: 'When the topup was purchased (no end date - topups never expire)', example: 'Timestamp.now()' },
      { name: 'paymentMethod', type: 'string', required: true, description: 'Payment method used (google / apple)', example: 'google' },
      { name: 'transactionId', type: 'string', required: true, description: 'Payment transaction ID from the billing provider', example: 'GPA.1234-5678-9012-34567' },
      { name: 'isActive', type: 'boolean', required: false, description: 'Active / revoked status of this topup record', example: 'true' },
    ],
  },
  {
    id: 'offer-plans',
    name: 'Offer Plans',
    icon: Icons.topupPlan,
    description: 'Manage promotional top-up offers, display settings, and dynamic time limits.',
    firebaseCollection: 'offer_plan',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique offer plan ID', example: 'offer_promo_1' },
      { name: 'name', type: 'string', required: true, description: 'Internal name for the offer plan', example: 'Summer Special Offer' },
      {
        name: 'bgImage', type: 'object', required: false, description: 'Background image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'offers/summer.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/offers/summer.jpg' },
        ]
      },
      { name: 'badgeText', type: 'string', required: true, description: 'Text for the highlight badge', example: 'Limited Time' },
      { name: 'title', type: 'string', required: true, description: 'Main title shown to user', example: 'Get 100 Prompts' },
      { name: 'subtitle', type: 'string', required: true, description: 'Subtitle shown below title', example: 'Unlock premium AI image generation' },
      { name: 'price', type: 'number', required: true, description: 'Current sale price', example: '29' },
      { name: 'originalPrice', type: 'number', required: false, description: 'Original price to show strikethrough', example: '99' },
      { name: 'promptLimit', type: 'number', required: true, description: 'Number of prompts included in the offer', example: '100' },
      { name: 'features', type: 'string[]', required: true, description: 'List of feature highlights', example: '["100 Premium Prompts", "No Expiry", "Instant Access"]' },
      { name: 'buttonText', type: 'string', required: false, description: 'Custom CTA button text', example: 'Claim Offer Now' },
      { name: 'googleProductId', type: 'string', required: false, description: 'Google Play in-app product ID', example: 'com.example.app.offer.summer' },
      { name: 'status', type: 'string', required: true, description: 'Current status (active or draft)', example: 'active' },
      { name: 'timeLimit', type: 'number', required: true, description: 'Time limit in hours (e.g., 12, 24)', example: '24' },
      { name: 'showAfter', type: 'number', required: true, description: 'Show offer after N actions or hours', example: '5' },
      { name: 'order', type: 'number', required: true, description: 'Display priority order', example: '1' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'Admin user ID who created the offer', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'updatedBy', type: 'string', required: false, description: 'Admin user ID who last updated the offer', example: 'user_abc123' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'Deletion timestamp', example: 'Timestamp.now()' },
      { name: 'deletedBy', type: 'string', required: false, description: 'Admin user ID who soft deleted the offer', example: 'user_abc123' },
    ],
  },
  {
    id: 'notification-history',
    name: 'Notification History',
    icon: Icons.clock,
    description: 'Track all sent notifications and delivery statistics',
    firebaseCollection: 'notification_history',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique history record ID', example: 'history_abc123' },
      { name: 'templateId', type: 'string', required: true, description: 'Template ID used', example: 'template_abc123' },
      { name: 'templateName', type: 'string', required: true, description: 'Template name', example: 'New Prompt Alert' },
      { name: 'templateType', type: 'string', required: true, description: 'Template type', example: 'new_prompt' },
      { name: 'title', type: 'string', required: true, description: 'Final notification title (after variable replacement)', example: 'New Prompt: Sunset Mountain' },
      { name: 'body', type: 'string', required: true, description: 'Final notification body (after variable replacement)', example: 'Check out this new prompt!' },
      { name: 'imageUrl', type: 'string', required: false, description: 'Notification image URL', example: 'https://example.com/image.jpg' },
      { name: 'data', type: 'object', required: true, description: 'Data used for variable replacement', example: '{promptId: "prompt_123", promptTitle: "Sunset"}' },
      { name: 'targetCount', type: 'number', required: true, description: 'Total devices targeted', example: '1500' },
      { name: 'successCount', type: 'number', required: true, description: 'Successfully delivered', example: '1450' },
      { name: 'failureCount', type: 'number', required: true, description: 'Failed deliveries', example: '50' },
      { name: 'failedTokens', type: 'string[]', required: false, description: 'Array of failed FCM tokens', example: '["token1", "token2"]' },
      { name: 'sentAt', type: 'Timestamp', required: true, description: 'When notification was sent', example: 'Timestamp.now()' },
      { name: 'sentBy', type: 'string', required: true, description: 'Admin user ID who sent', example: 'user_admin123' },
      { name: 'sentByEmail', type: 'string', required: false, description: 'Admin email for display', example: 'admin@example.com' },
      { name: 'sentByName', type: 'string', required: false, description: 'Admin name for display', example: 'John Admin' },
    ],
  },
  {
    id: 'notification-templates',
    name: 'Notification Templates',
    icon: Icons.folder,
    description: 'Manage notification templates for Firebase Cloud Messaging',
    firebaseCollection: 'notification_templates',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique template ID', example: 'template_abc123' },
      { name: 'name', type: 'string', required: true, description: 'Template name', example: 'New Prompt Alert' },
      { name: 'type', type: 'string', required: true, description: 'Template type (general/new_prompt/new_category)', example: 'new_prompt' },
      { name: 'title', type: 'string', required: true, description: 'Notification title with variables', example: 'New Prompt: {{promptTitle}}' },
      { name: 'body', type: 'string', required: true, description: 'Notification body with variables', example: 'Check out this new prompt!' },
      { name: 'description', type: 'string', required: true, description: 'Template description for UI', example: 'Notify users about new prompts' },
      { name: 'icon', type: 'string', required: true, description: 'Icon name for UI', example: 'sparkles' },
      { name: 'fields', type: 'TemplateField[]', required: true, description: 'Dynamic fields array', example: '[{name, label, type, required, placeholder}]' },
      { name: 'createdBy', type: 'string', required: true, description: 'Admin user ID who created', example: 'user_admin123' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'updatedBy', type: 'string', required: false, description: 'Admin user ID who last updated', example: 'user_admin123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When template was deleted', example: 'Timestamp.now()' },
      { name: 'deletedBy', type: 'string', required: false, description: 'Admin user ID who deleted', example: 'user_admin123' },
    ],
  },
  {
    id: 'feedback',
    name: 'Feedback',
    icon: Icons.feedback,
    description: 'User feedback and ratings',
    firebaseCollection: 'feedback',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique feedback ID', example: 'feedback_001' },
      { name: 'userId', type: 'string', required: true, description: 'User ID reference', example: 'user_abc123' },
      { name: 'message', type: 'string', required: true, description: 'Feedback message', example: 'Great app!' },
      { name: 'rating', type: 'number', required: true, description: 'Rating (1-5)', example: '5' },
      { name: 'deviceInfo', type: 'DeviceInfo', required: true, description: 'Device details object', example: '{model, os, appVersion}' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Feedback timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'feedback-groups',
    name: 'Feedback Groups',
    icon: Icons.users,
    description: 'Campaign-style groups that cluster dynamic feedback types for targeted users. Assignments are embedded as an array inside the group document - no separate collection needed.',
    firebaseCollection: 'feedback_groups',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique group identifier', example: 'group_abc123' },
      { name: 'name', type: 'string', required: true, description: 'Group display name', example: 'Post-Purchase Joy' },
      { name: 'description', type: 'string', required: true, description: 'Detailed purpose of the group', example: 'Target users who just bought premium' },
      { name: 'isActive', type: 'boolean', required: true, description: 'Whether this group is live', example: 'true' },
      { name: 'priority', type: 'number', required: true, description: 'Display priority - lower number = higher priority (1 is highest)', example: '1' },
      {
        name: 'assignedTypes', type: 'GroupTypeEntry[]', required: true, description: 'Embedded array of assigned feedback types with per-type active toggle.', example: '[{typeId, isActive}]', subFields: [
          { name: 'typeId', type: 'string', required: true, description: 'References a feedback_types document ID', example: 'type_xyz789' },
          { name: 'isActive', type: 'boolean', required: true, description: 'Per-type toggle - disable a type inside a group without removing it', example: 'true' },
        ]
      },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'admin_123' },
      { name: 'updatedAt', type: 'Timestamp', required: true, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'admin_123' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When group was deleted', example: 'Timestamp.now()' },
      { name: 'deletedBy', type: 'string', required: false, description: 'Admin user ID who deleted', example: 'admin_123' },
      { name: 'restoredAt', type: 'Timestamp', required: false, description: 'When group was restored from trash', example: 'Timestamp.now()' },
      { name: 'restoredBy', type: 'string', required: false, description: 'Admin user ID who restored the group', example: 'admin_123' },
    ],
  },
  {
    id: 'feedback-types',
    name: 'Feedback Types',
    icon: Icons.layers,
    description: 'Library of interaction rules, triggers, and UI flow steps',
    firebaseCollection: 'feedback_types',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique type identifier', example: 'type_xyz789' },
      { name: 'key', type: 'string', required: true, description: 'Event identifier / trigger key', example: 'image_gen_success' },
      { name: 'name', type: 'string', required: true, description: 'Internal name', example: 'NPS Survey' },
      { name: 'description', type: 'string', required: true, description: 'Purpose and usage summary', example: 'Measure user satisfaction after 5 generations' },
      { name: 'isActive', type: 'boolean', required: true, description: 'Status in library', example: 'true' },
      {
        name: 'trigger', type: 'object', required: true, description: 'Activation trigger rules', example: '{frequency, cooldownHours, maxShowCount}', subFields: [
          { name: 'frequency', type: 'number', required: true, description: 'Show every Nth occurrence', example: '5' },
          { name: 'cooldownHours', type: 'number', required: true, description: 'Wait time before re-showing', example: '24' },
          { name: 'maxShowCount', type: 'number', required: true, description: 'Max times to show to a user', example: '3' },
        ]
      },
      {
        name: 'display', type: 'object', required: true, description: 'Presentation settings', example: '{userHeatmap}', subFields: [
          { name: 'userHeatmap', type: 'string', required: true, description: 'Target user activity level (low, medium, high)', example: 'medium' },
        ]
      },
      {
        name: 'appLocation', type: 'object', required: true, description: 'Technical mounting point', example: '{screenName, notes}', subFields: [
          { name: 'screenName', type: 'string', required: true, description: 'Human screen label', example: 'Results Screen' },
          { name: 'notes', type: 'string', required: false, description: 'Implementation notes', example: 'Shows after generation completes' },
        ]
      },
      {
        name: 'flow', type: 'object[]', required: true, description: 'Multi-step interaction sequence', example: '[{step, content, ...}]', subFields: [
          { name: 'step', type: 'number', required: true, description: 'Sequence index', example: '1' },
          {
            name: 'content', type: 'object', required: true, description: 'Texts and buttons', example: '{title, description, ...}', subFields: [
              { name: 'title', type: 'string', required: true, description: 'Step title', example: 'Quick Question' },
              { name: 'description', type: 'string', required: true, description: 'Body text', example: 'How do you like the results?' },
              { name: 'positiveButtonText', type: 'string', required: true, description: 'Primary action label', example: 'Love it!' },
              { name: 'negativeButtonText', type: 'string', required: true, description: 'Secondary action label', example: 'Not really' },
            ]
          },
          { name: 'redirectOnPositive', type: 'object', required: true, description: 'Next action if positive', example: '{type: "next_step"}' },
          { name: 'redirectOnNegative', type: 'object', required: true, description: 'Next action if negative', example: '{type: "dismiss"}' },
        ]
      },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation date', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'Admin UID', example: 'admin_123' },
      { name: 'updatedAt', type: 'Timestamp', required: true, description: 'Last edit date', example: 'Timestamp.now()' },
      { name: 'updatedBy', type: 'string', required: false, description: 'Admin UID', example: 'admin_123' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When type was soft-deleted', example: 'Timestamp.now()' },
      { name: 'deletedBy', type: 'string', required: false, description: 'Admin user ID who deleted', example: 'admin_123' },
      { name: 'restoredAt', type: 'Timestamp', required: false, description: 'When type was restored from trash', example: 'Timestamp.now()' },
      { name: 'restoredBy', type: 'string', required: false, description: 'Admin user ID who restored the type', example: 'admin_123' },
    ],
  },
  {
    id: 'feedback-user-state',
    name: 'User Feedback State',
    icon: Icons.user,
    description: 'Per-user trigger state stored as a subcollection under each user. Mobile app reads this on startup to sync local cache, and writes to it when feedback is shown. Used to enforce frequency, cooldown, and maxShowCount rules without querying all interactions.',
    firebaseCollection: 'users/{userId}/feedbackState/{typeId}',
    fields: [
      { name: 'typeId', type: 'string', required: true, description: 'The feedback type this state tracks (same as document ID)', example: 'type_xyz789' },
      { name: 'eventFireCount', type: 'number', required: true, description: 'How many times the trigger event has fired for this user. Managed in local cache on mobile, synced to Firestore periodically.', example: '5' },
      { name: 'totalShownCount', type: 'number', required: true, description: 'How many times this feedback type has been shown to this user. Incremented atomically when feedback is displayed.', example: '2' },
      { name: 'lastShownAt', type: 'Timestamp | null', required: true, description: 'When this feedback was last shown to the user. Used for cooldown check: if (now - lastShownAt) < cooldownHours → skip.', example: 'Timestamp.now()' },
      { name: 'updatedAt', type: 'Timestamp', required: true, description: 'Last write timestamp', example: 'Timestamp.now()' },
    ],
    isSubCollection: true,
  },
  {
    id: 'feedback-responses',
    name: 'Feedback Responses',
    icon: Icons.feedback,
    description: 'Stores what the user actually answered when a feedback prompt was shown. One document per user response. Written by the mobile app, read by the admin analytics dashboard.',
    firebaseCollection: 'feedback_responses',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Auto-generated document ID', example: 'resp_abc123' },
      { name: 'userId', type: 'string', required: true, description: 'User who responded', example: 'user_xyz789' },
      { name: 'feedbackTypeId', type: 'string', required: true, description: 'Which feedback type was shown', example: 'type_abc123' },
      { name: 'groupId', type: 'string', required: true, description: 'Which group triggered this feedback', example: 'group_789' },
      { name: 'response', type: 'string', required: true, description: 'User response: positive / negative / dismissed', example: 'positive' },
      { name: 'stepReachedAt', type: 'number', required: true, description: 'Which flow step the user was on when they responded (1-based)', example: '1' },
      { name: 'respondedAt', type: 'Timestamp', required: true, description: 'When the user responded', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'devices',
    name: 'Devices',
    icon: Icons.smartphone,
    description: 'Track devices and enforce account limits per device',
    firebaseCollection: 'devices',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Document ID (same as deviceId)', example: 'device_abc123' },
      { name: 'deviceId', type: 'string', required: true, description: 'Unique device identifier', example: 'device_abc123' },
      { name: 'accountIds', type: 'string[]', required: true, description: 'Array of user IDs on this device', example: '["user1", "user2", "user3"]' },
      { name: 'accountCount', type: 'number', required: true, description: 'Number of accounts (length of accountIds)', example: '3' },
      {
        name: 'accounts', type: 'DeviceAccount[]', required: true, description: 'Detailed account information array', example: '[{userId, email, name, photoURL, firstLoginAt, lastLoginAt}]', subFields: [
          { name: 'userId', type: 'string', required: true, description: 'User ID', example: 'user_123' },
          { name: 'email', type: 'string', required: true, description: 'User email', example: 'user@example.com' },
          { name: 'name', type: 'string', required: true, description: 'User name', example: 'John Doe' },
          { name: 'photoURL', type: 'string', required: true, description: 'Photo URL', example: 'https://...' },
          { name: 'firstLoginAt', type: 'Timestamp', required: true, description: 'First login on this device', example: 'Timestamp.now()' },
          { name: 'lastLoginAt', type: 'Timestamp', required: true, description: 'Last login on this device', example: 'Timestamp.now()' },
        ]
      },
      {
        name: 'deviceInfo', type: 'DeviceInfo', required: true, description: 'Device metadata object', example: '{model, os, appVersion}', subFields: [
          { name: 'model', type: 'string', required: true, description: 'Device model', example: 'iPhone 14' },
          { name: 'os', type: 'string', required: true, description: 'Operating system', example: 'iOS 16.5' },
          { name: 'appVersion', type: 'string', required: true, description: 'App version', example: '1.2.0' },
        ]
      },
      { name: 'firstLoginAt', type: 'Timestamp', required: true, description: 'First account login on this device', example: 'Timestamp.now()' },
      { name: 'lastLoginAt', type: 'Timestamp', required: true, description: 'Most recent login', example: 'Timestamp.now()' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Device document creation', example: 'Timestamp.now()' },
      { name: 'updatedAt', type: 'Timestamp', required: true, description: 'Last update timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'countries',
    name: 'Countries',
    icon: Icons.globe,
    description: 'Country-specific category assignments',
    firebaseCollection: 'countries',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique country ID', example: 'country_us' },
      { name: 'name', type: 'string', required: true, description: 'Country name', example: 'United States' },
      { name: 'isoCode', type: 'string', required: true, description: 'ISO country code', example: 'US' },
      { name: 'categories', type: 'string[]', required: true, description: 'Assigned category IDs', example: '["cat_001", "cat_002"]' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'user_abc123' },
      { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'isDeleted', type: 'boolean', required: true, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When country was deleted', example: 'Timestamp.now()' },
      { name: 'deletedBy', type: 'string', required: false, description: 'User ID who deleted', example: 'user_abc123' },
    ],
  },
  {
    id: 'app-settings',
    name: 'App Settings',
    icon: Icons.appSettings,
    description: 'Global application configuration Default ID : app_config',
    firebaseCollection: 'app_settings',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Settings document ID', example: 'app_config' },
      { name: 'languagesSupported', type: 'string[]', required: false, description: 'Supported language codes', example: '["english", "hindi", "french"]' },
      { name: 'privacyPolicy', type: 'string', required: false, description: 'Privacy policy URL', example: 'https://example.com/privacy' },
      { name: 'terms', type: 'string', required: false, description: 'Terms & conditions URL', example: 'https://example.com/terms' },
      { name: 'premiumTerms', type: 'string', required: false, description: 'Premium tier Terms & conditions URL', example: 'https://example.com/premium-terms' },
      { name: 'deleteAccountReq', type: 'string', required: false, description: 'Account deletion request URL', example: 'https://example.com/delete-account' },
      { name: 'minimumVersion', type: 'string', required: false, description: 'Minimum required app version', example: '1.0.0' },
      { name: 'liveVersion', type: 'string', required: false, description: 'Current live app version', example: '1.2.0' },
      {
        name: 'googleReview', type: 'object', required: false, description: 'Google Play Store review trigger versioning', example: '{ googleReviewVersion, googleReviewVersionCode }', subFields: [
          { name: 'googleReviewVersion', type: 'string', required: false, description: 'App version string when review should trigger', example: '1.1.0' },
          { name: 'googleReviewVersionCode', type: 'string', required: false, description: 'Internal build code when review should trigger', example: '15' },
        ]
      },
      {
        name: 'imageConfig', type: 'object', required: false, description: 'Production configuration for external image generation API', example: '{ imageGenerationEndpoint, apiPrefix, ..., imageUrlPrefix }', subFields: [
          { name: 'imageGenerationEndpoint', type: 'string', required: false, description: 'Base endpoint URL for image generation', example: 'https://api.example.com/generate' },
          { name: 'imageGenerationApiDoc', type: 'string', required: false, description: 'Documentation URL for the image generation API', example: 'https://docs.example.com' },
          { name: 'apiPrefix', type: 'string', required: false, description: 'Routing prefix for the API', example: 'api' },
          { name: 'apiVersion', type: 'string', required: false, description: 'Version identifier for the API', example: 'v1' },
          { name: 'imageUrlPrefix', type: 'string', required: false, description: 'CDN prefix for accessing generated images', example: 'https://xxxxxxxxxx.cloudfront.net' },
        ]
      },
      {
        name: 'stagingImageConfig', type: 'object', required: false, description: 'Staging configuration for external image generation API (mirrors imageConfig structure)', example: '{ imageGenerationEndpoint, apiPrefix, ..., imageUrlPrefix }', subFields: [
          { name: 'imageGenerationEndpoint', type: 'string', required: false, description: 'Base endpoint URL for staging image generation', example: 'https://staging-api.example.com' },
          { name: 'imageGenerationApiDoc', type: 'string', required: false, description: 'Documentation URL for the staging API', example: 'https://docs.example.com' },
          { name: 'apiPrefix', type: 'string', required: false, description: 'Routing prefix for staging', example: 'api' },
          { name: 'apiVersion', type: 'string', required: false, description: 'Version identifier for staging', example: 'v1' },
          { name: 'imageUrlPrefix', type: 'string', required: false, description: 'CDN prefix for staging images', example: 'https://xxxxxxxxxx.cloudfront.net' },
        ]
      },
      {
        name: 'banners', type: 'BannerPrompt[]', required: false, description: 'Array of banner prompt references with cropped banner image map', example: '[{promptId, order, image}]', subFields: [
          { name: 'promptId', type: 'string', required: true, description: 'Reference to prompt document ID', example: 'prompt_123' },
          { name: 'order', type: 'number', required: true, description: 'Display priority', example: '0' },
          {
            name: 'image', type: 'object', required: false, description: 'Cropped banner image stored in S3', example: '{ isS3, key, url }', subFields: [
              { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
              { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'banner-images/banner_prompt_123.jpg' },
              { name: 'url', type: 'string', required: true, description: 'CDN URL for the cropped banner', example: 'https://xxxxxxxxxx.cloudfront.net/banner-images/banner_prompt_123.jpg' },
            ]
          },
        ]
      },
      { name: 'maxAccountsPerDevice', type: 'number', required: true, description: 'Maximum accounts allowed per device', example: '3' },
      {
        name: 'defaultModel', type: 'object', required: true, description: 'Default AI model configuration', example: '{provider, model}', subFields: [
          { name: 'provider', type: 'string', required: true, description: 'AI service provider', example: 'openai' },
          { name: 'model', type: 'string', required: true, description: 'Model identifier', example: 'dall-e-3' },
        ]
      },
      { name: 'forceDefaultModel', type: 'boolean', required: true, description: 'Whether to bypass user preference and force default model', example: 'false' },
      { name: 'fallbackModelSequence', type: 'object[]', required: true, description: 'Ordered sequence of fallback models on failure', example: '[{provider: "stability", model: "sdxl"}]' },
      { name: 'lastUpdated', type: 'Timestamp', required: true, description: 'Last settings update timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'theme-settings',
    name: 'Theme Settings',
    icon: Icons.palette,
    description: 'Manage application colors and theme templates',
    firebaseCollection: 'app_settings/color_templates',
    docId: 'color_templates',
    fields: [
      {
        name: 'activeColors', type: 'object', required: true, description: 'Currently active theme colors', example: '{primary, secondary, accent, background}', subFields: [
          { name: 'primary', type: 'string', required: true, description: 'Primary brand color', example: '#FFD700' },
          { name: 'secondary', type: 'string', required: true, description: 'Secondary color', example: '#1A1A1A' },
          { name: 'accent', type: 'string', required: true, description: 'Accent color', example: '#FFFBE6' },
          { name: 'background', type: 'string', required: true, description: 'App background color', example: '#FFFFFF' },
        ]
      },
      {
        name: 'default', type: 'object', required: true, description: 'System default colors (immutable)', example: '{primary, secondary, accent, background}', subFields: [
          { name: 'primary', type: 'string', required: true, description: 'Primary brand color', example: '#FFD700' },
          { name: 'secondary', type: 'string', required: true, description: 'Secondary color', example: '#1A1A1A' },
          { name: 'accent', type: 'string', required: true, description: 'Accent color', example: '#FFFBE6' },
          { name: 'background', type: 'string', required: true, description: 'App background color', example: '#FFFFFF' },
        ]
      },
    ],
    subCollections: [
      {
        id: 'color-templates',
        name: 'Color Templates',
        icon: Icons.copy,
        description: 'Saved theme templates that can be activated',
        firebaseCollection: 'app_settings/color_templates/templates',
        fields: [
          { name: 'id', type: 'string', required: true, description: 'Unique template ID', example: 'template_abc123' },
          { name: 'name', type: 'string', required: true, description: 'Template name', example: 'Dark Mode' },
          {
            name: 'colors', type: 'object', required: true, description: 'Template color palette', example: '{primary, secondary, accent, background}', subFields: [
              { name: 'primary', type: 'string', required: true, description: 'Primary brand color', example: '#FFD700' },
              { name: 'secondary', type: 'string', required: true, description: 'Secondary color', example: '#1A1A1A' },
              { name: 'accent', type: 'string', required: true, description: 'Accent color', example: '#FFFBE6' },
              { name: 'background', type: 'string', required: true, description: 'App background color', example: '#FFFFFF' },
            ]
          },
          { name: 'isDefault', type: 'boolean', required: true, description: 'Whether this is the currently active template', example: 'true' },
          { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'admin_123' },
          { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
        ],
        isSubCollection: true,
      },
    ],
  },
  {
    id: 'app-settings-activity',
    name: 'App Settings Activity',
    icon: Icons.clock,
    description: 'Track all changes made to app settings by admins',
    firebaseCollection: 'app_settings_activity',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique activity ID', example: 'activity_abc123' },
      { name: 'adminId', type: 'string', required: true, description: 'Admin user ID who made changes', example: 'user_admin123' },
      { name: 'adminName', type: 'string', required: true, description: 'Admin user name', example: 'John Admin' },
      { name: 'adminEmail', type: 'string', required: true, description: 'Admin email address', example: 'admin@example.com' },
      {
        name: 'changes', type: 'FieldChange[]', required: true, description: 'Array of field changes', example: '[{field, fieldLabel, oldValue, newValue}]', subFields: [
          { name: 'field', type: 'string', required: true, description: 'Technial field name', example: 'defaultModel.model' },
          { name: 'fieldLabel', type: 'string', required: true, description: 'Readable field label', example: 'AI Model' },
          { name: 'oldValue', type: 'any', required: true, description: 'Value before change', example: 'dall-e-2' },
          { name: 'newValue', type: 'any', required: true, description: 'Value after change', example: 'dall-e-3' },
        ]
      },
      { name: 'timestamp', type: 'Timestamp', required: true, description: 'When changes were made', example: 'Timestamp.now()' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Activity creation timestamp', example: 'Timestamp.now()' },
    ],
  },
  {
    id: 'featured-prompts',
    name: 'Featured Prompts',
    icon: Icons.star,
    description: 'Manage featured prompts displayed prominently on the home page',
    firebaseCollection: 'featured_prompt',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique prompt ID', example: 'prompt_xyz789' },
      { name: 'title', type: 'string', required: true, description: 'Prompt title', example: 'Passport Photo' },
      { name: 'prompt', type: 'string', required: true, description: 'Full AI prompt text', example: 'A professional passport photo...' },
      { name: 'url', type: 'string', required: false, description: 'Legacy display URL', example: 'https://xxxxxxxxxx.cloudfront.net/image.jpg' },
      {
        name: 'image', type: 'object', required: false, description: 'Structured image map', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'featured-prompts/xyz.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/featured-prompts/xyz.jpg' },
        ]
      },
      { name: 'enableComparison', type: 'boolean', required: false, description: 'Whether to enable comparison mode with a second image', example: 'true' },
      {
        name: 'image2', type: 'object', required: false, description: 'Structured second image map for comparison mode', example: '{ isS3, key, url }', subFields: [
          { name: 'isS3', type: 'boolean', required: true, description: 'True if stored in S3', example: 'true' },
          { name: 'key', type: 'string', required: true, description: 'S3 object key', example: 'featured-prompts/xyz_2.jpg' },
          { name: 'url', type: 'string', required: true, description: 'CDN URL', example: 'https://xxxxxxxxxx.cloudfront.net/featured-prompts/xyz_2.jpg' },
        ]
      },
      { name: 'imageRequirement', type: 'number', required: false, description: 'Image requirement (-1: none, 0: optional, 1-4: required count)', example: '0' },
      { name: 'tags', type: 'string[]', required: false, description: 'Array of tags', example: '["portrait", "professional"]' },
      { name: 'order', type: 'number', required: false, description: 'Display priority order', example: '1' },
      { name: 'likesCount', type: 'number', required: false, description: 'Total likes count', example: '245' },
      { name: 'savesCount', type: 'number', required: false, description: 'Total saves count', example: '89' },
      { name: 'searchCount', type: 'number', required: false, description: 'Search count', example: '1200' },
      {
        name: 'customFields', type: 'object[]', required: false, description: 'Array of custom fields', example: '[{name, type, options}]', subFields: [
          { name: 'name', type: 'string', required: true, description: 'Field name', example: 'Style' },
          { name: 'type', type: 'string', required: true, description: 'Field type', example: 'select' },
          { name: 'options', type: 'string[]', required: false, description: 'Options for select field', example: '["Photorealistic", "Anime"]' }
        ]
      },
      { name: 'useMetadata', type: 'boolean', required: false, description: 'Whether to use custom metadata', example: 'false' },
      { name: 'metadata', type: 'object', required: false, description: 'Custom JSON metadata', example: '{"key": "value"}' },
      { name: 'createdAt', type: 'Timestamp', required: true, description: 'Creation timestamp', example: 'Timestamp.now()' },
      { name: 'createdBy', type: 'string', required: true, description: 'User ID who created', example: 'user_abc123' },
      { name: 'updatedBy', type: 'string', required: false, description: 'User ID who last updated', example: 'user_abc123' },
      { name: 'updatedAt', type: 'Timestamp', required: false, description: 'Last update timestamp', example: 'Timestamp.now()' },
      { name: 'isDeleted', type: 'boolean', required: false, description: 'Soft delete flag', example: 'false' },
      { name: 'deletedAt', type: 'Timestamp', required: false, description: 'When prompt was deleted', example: 'Timestamp.now()' },
      {
        name: 'deletedBy', type: 'string ', required: false, description: 'User ID or user info who deleted', example: 'user_abc123', subFields: [
          { name: 'id', type: 'string', required: true, description: 'User ID', example: 'user_123' },
          { name: 'name', type: 'string', required: true, description: 'User name', example: 'John Doe' },
          { name: 'email', type: 'string', required: true, description: 'User email', example: 'john@example.com' },
        ]
      },
    ]
  }
];


export default function DeveloperGuidePage() {
  const [selectedCollection, setSelectedCollection] = useState<string>('users');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showWireframe, setShowWireframe] = useState<boolean>(true);

  // Flatten all collections including subcollections for easy lookup
  const allCollections: Collection[] = [];
  collections.forEach((collection) => {
    allCollections.push(collection);
    if (collection.subCollections) {
      allCollections.push(...collection.subCollections);
    }
  });

  const currentCollection = allCollections.find((c) => c.id === selectedCollection);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const getTypeColor = (type: string) => {
    if (type.includes('string')) return 'text-blue-600 bg-blue-50';
    if (type.includes('number')) return 'text-green-600 bg-green-50';
    if (type.includes('boolean')) return 'text-purple-600 bg-purple-50';
    if (type.includes('Timestamp')) return 'text-orange-600 bg-orange-50';
    if (type.includes('[]')) return 'text-pink-600 bg-pink-50';
    return 'text-gray-600 bg-gray-50';
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'Developer Guide' }]} />

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Developer Guide
          </h1>
          <p className="text-secondary mt-2 font-body">
            Complete reference for all collections, fields, and data structures
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Collections Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-primary/10 p-4 sticky top-22 self-start h-[calc(100vh-120px)] overflow-y-auto scrollbar-hide flex flex-col">
              <h2 className="text-lg font-bold text-primary font-heading mb-4 shrink-0">
                Collections
              </h2>
              <nav className="space-y-1 overflow-y-auto scrollbar-hide flex-1 pr-1">
                {collections.map((collection) => {
                  const IconComponent = collection.icon;
                  const isActive = selectedCollection === collection.id;
                  const hasSubCollections = collection.subCollections && collection.subCollections.length > 0;

                  return (
                    <div key={collection.id}>
                      <button
                        onClick={() => setSelectedCollection(collection.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${isActive
                          ? 'bg-accent text-primary font-semibold'
                          : 'text-secondary hover:bg-background font-medium'
                          }`}
                      >
                        <IconComponent size={18} />
                        <span className="text-sm font-body">{collection.name}</span>
                      </button>

                      {/* Subcollections */}
                      {hasSubCollections && (
                        <div className="ml-4 mt-1 space-y-1 border-l-2 border-primary/10 pl-2">
                          {collection.subCollections!.map((subCollection) => {
                            const SubIconComponent = subCollection.icon;
                            const isSubActive = selectedCollection === subCollection.id;
                            return (
                              <button
                                key={subCollection.id}
                                onClick={() => setSelectedCollection(subCollection.id)}
                                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-left text-sm ${isSubActive
                                  ? 'bg-accent/80 text-primary font-semibold'
                                  : 'text-secondary/80 hover:bg-background/50 font-normal'
                                  }`}
                              >
                                <Icons.cornerDownRight size={14} />
                                <SubIconComponent size={16} />
                                <span className="text-xs font-body">{subCollection.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Collection Details */}
          <div className="lg:col-span-3">
            {currentCollection && (
              <div className="space-y-6">
                {/* Collection Header */}
                <div className="bg-gradient-to-r from-accent/10 to-secondary/10 rounded-lg p-6 border border-primary/10">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <currentCollection.icon size={32} className="text-accent" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-primary font-heading mb-2">
                        {currentCollection.name}
                      </h2>
                      <p className="text-secondary font-body mb-3">
                        {currentCollection.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-secondary/20 text-primary font-mono">
                          <Icons.file size={14} className="mr-2" />
                          {currentCollection.firebaseCollection}
                        </span>
                        <button
                          onClick={() =>
                            copyToClipboard(
                              currentCollection.firebaseCollection,
                              'collection-name'
                            )
                          }
                          className="p-1.5 hover:bg-accent/20 rounded transition-colors"
                          title="Copy collection name"
                        >
                          {copiedField === 'collection-name' ? (
                            <Icons.check size={16} className="text-accent" />
                          ) : (
                            <Icons.copy size={16} className="text-secondary" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fields Table */}
                <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
                  <div className="p-6 border-b border-primary/10">
                    <h3 className="text-xl font-bold text-primary font-heading">
                      Fields Reference
                    </h3>
                    <p className="text-sm text-secondary font-body mt-1">
                      {currentCollection.fields.length} fields in this collection
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-background border-b border-primary/10">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-primary font-body uppercase">
                            Field Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-primary font-body uppercase">
                            Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-primary font-body uppercase">
                            Required
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-primary font-body uppercase">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-primary font-body uppercase">
                            Example
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-primary font-body uppercase">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-primary/10">
                        {currentCollection.fields.map((field, index) => (
                          <tr
                            key={index}
                            className="hover:bg-background/50 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <code className="text-sm font-mono font-semibold text-primary bg-accent/10 px-2 py-1 rounded">
                                {field.name}
                              </code>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium font-mono ${getTypeColor(
                                  field.type
                                )}`}
                              >
                                {field.type}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              {field.required ? (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-secondary/20 text-secondary">
                                  <Icons.alert size={12} className="mr-1" />
                                  Required
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                  Optional
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm text-secondary font-body">
                                {field.description}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-xs w-fit font-mono text-primary bg-background px-2 py-1 rounded border border-primary/10">
                                {field.example}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() =>
                                  copyToClipboard(field.example, field.name)
                                }
                                className="p-2 hover:bg-accent/20 rounded transition-colors"
                                title="Copy example"
                              >
                                {copiedField === field.name ? (
                                  <Icons.check size={16} className="text-accent" />
                                ) : (
                                  <Icons.copy size={16} className="text-secondary" />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Schema & Terminal Wireframe View */}
                <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
                  <div className="p-6 border-b border-primary/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-primary font-heading">
                        Collection Schema & Structure
                      </h3>
                      <p className="text-sm text-secondary font-body mt-1">
                        Terminal-style wireframe of fields and nested objects
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const renderTree = (fields: Field[], prefix = '', isLast = true): string => {
                            let result = '';
                            fields.forEach((field, index) => {
                              const isFieldLast = index === fields.length - 1;
                              const currentPrefix = isFieldLast ? '└── ' : '├── ';
                              result += `${prefix}${currentPrefix}${field.name} (${field.type})${field.required ? ' [REQUIRED]' : ''}\n`;

                              if (field.subFields && field.subFields.length > 0) {
                                const nextPrefix = prefix + (isFieldLast ? '    ' : '│   ');
                                result += renderTree(field.subFields, nextPrefix, true);
                              }
                            });
                            return result;
                          };

                          let wireframeText = `Collection: ${currentCollection.firebaseCollection}\n`;
                          wireframeText += renderTree(currentCollection.fields);

                          if (currentCollection.subCollections && currentCollection.subCollections.length > 0) {
                            wireframeText += `\nSub-Collections:\n`;
                            currentCollection.subCollections.forEach((sub, index) => {
                              const isSubLast = index === currentCollection.subCollections!.length - 1;
                              wireframeText += `${isSubLast ? '└── ' : '├── '}${sub.name} (${sub.firebaseCollection})\n`;
                              wireframeText += renderTree(sub.fields, isSubLast ? '    ' : '│   ');
                            });
                          }

                          copyToClipboard(wireframeText, 'wireframe');
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-secondary text-background rounded-lg font-semibold hover:bg-secondary/90 transition-all text-sm"
                      >
                        {copiedField === 'wireframe' ? (
                          <>
                            <Icons.check size={16} />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Icons.copy size={16} />
                            <span>Copy Wireframe</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          const schemaCode = `${currentCollection.name.replace(
                            /\s+/g,
                            ''
                          )} {\n${currentCollection.fields
                            .map(
                              (f) =>
                                `  ${f.name}${f.required ? '' : '?'}: ${f.type};`
                            )
                            .join('\n')}\n}`;
                          copyToClipboard(schemaCode, 'schema');
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all text-sm"
                      >
                        {copiedField === 'schema' ? (
                          <>
                            <Icons.check size={16} />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Icons.copy size={16} />
                            <span>Copy Schema</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="p-6 bg-primary/95 overflow-x-auto min-h-75">
                    <pre className="text-sm font-mono text-green-400 leading-relaxed">
                      <code>
                        <span className="text-blue-400">Collection: </span>
                        <span className="text-white">{currentCollection.firebaseCollection}</span>
                        {currentCollection.docId && (
                          <>
                            <span className="text-white/50 ml-2"> (Document: {currentCollection.docId})</span>
                          </>
                        )}
                        {'\n'}
                        {currentCollection.fields.map((field, index, arr) => {
                          const isLast = index === arr.length - 1;
                          const renderField = (f: Field, prefix: string = '', last: boolean = true): React.ReactNode => {
                            return (
                              <div key={f.name}>
                                <span className="text-gray-500">{prefix}{last ? '└── ' : '├── '}</span>
                                <span className="text-yellow-400">{f.name}</span>
                                <span className="text-gray-400"> (</span>
                                <span className="text-pink-400">{f.type}</span>
                                <span className="text-gray-400">)</span>
                                {f.required && (
                                  <span className="text-red-400 text-[10px] ml-2 font-bold">[REQUIRED]</span>
                                )}
                                {'\n'}
                                {f.subFields && f.subFields.map((sub, i, subArr) => {
                                  return renderField(sub, prefix + (last ? '    ' : '│   '), i === subArr.length - 1);
                                })}
                              </div>
                            );
                          };
                          return renderField(field, '', isLast);
                        })}

                        {currentCollection.subCollections && currentCollection.subCollections.length > 0 && (
                          <>
                            {'\n'}
                            <span className="text-blue-400">Sub-Collections:</span>
                            {'\n'}
                            {currentCollection.subCollections.map((sub, index, arr) => {
                              const isSubLast = index === arr.length - 1;
                              return (
                                <div key={sub.id}>
                                  <span className="text-gray-500">{isSubLast ? '└── ' : '├── '}</span>
                                  <span className="text-white font-bold">{sub.name}</span>
                                  <span className="text-white/50 text-xs ml-2">({sub.firebaseCollection})</span>
                                  {'\n'}
                                  {sub.fields.map((field, fIndex, fArr) => {
                                    const isLast = fIndex === fArr.length - 1;
                                    const renderSubField = (f: Field, prefix: string = '', last: boolean = true): React.ReactNode => {
                                      return (
                                        <div key={f.name}>
                                          <span className="text-gray-500">{prefix}{last ? '└── ' : '├── '}</span>
                                          <span className="text-yellow-400">{f.name}</span>
                                          <span className="text-gray-400"> (</span>
                                          <span className="text-pink-400">{f.type}</span>
                                          <span className="text-gray-400">)</span>
                                          {f.required && (
                                            <span className="text-red-400 text-[10px] ml-2 font-bold">[REQUIRED]</span>
                                          )}
                                          {'\n'}
                                          {f.subFields && f.subFields.map((subF, sfIndex, sfArr) => {
                                            return renderSubField(subF, prefix + (last ? '    ' : '│   '), sfIndex === sfArr.length - 1);
                                          })}
                                        </div>
                                      );
                                    };
                                    return renderSubField(field, isSubLast ? '    ' : '│   ', isLast);
                                  })}
                                </div>
                              );
                            })}
                          </>
                        )}
                      </code>
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
