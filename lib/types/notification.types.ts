import { Timestamp } from 'firebase/firestore';

/**
 * Notification template types
 */
export type NotificationTemplateType = 'new_prompt' | 'new_category' | 'general';

/**
 * Notification template document in Firestore
 * Collection: notification_templates
 */
export interface NotificationTemplate {
  id: string;
  type: NotificationTemplateType;
  name: string;
  title: string;              // Template for notification title (can use {{variables}})
  body: string;               // Template for notification body (can use {{variables}})
  icon: string;               // Icon name from Icons config
  description: string;        // Description shown in UI
  fields: TemplateField[];    // Required fields for this template
  isActive: boolean;          // Whether template is active
  order: number;              // Display order
  createdAt: Timestamp;
  createdBy: string;          // Admin user ID who created
  updatedAt: Timestamp;
  updatedBy?: string;         // Admin user ID who last updated
  // Soft delete fields
  isDeleted: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;         // Admin user ID who deleted
}

/**
 * Template field definition
 */
export interface TemplateField {
  name: string;               // Field name (e.g., "promptId")
  label: string;              // Display label (e.g., "Prompt ID")
  type: 'text' | 'url' | 'textarea';
  required: boolean;
  placeholder?: string;
  helpText?: string;
}

/**
 * Notification data for new prompt
 */
export interface NewPromptNotificationData {
  promptId: string;
  promptTitle: string;
  promptImageUrl?: string;
  categoryName?: string;
}

/**
 * Notification data for new category
 */
export interface NewCategoryNotificationData {
  categoryId: string;
  categoryName: string;
  categoryIcon?: string;
}

/**
 * Notification data for general announcement
 */
export interface GeneralNotificationData {
  message: string;
  actionUrl?: string;
}

/**
 * Base notification payload
 */
export interface NotificationPayload {
  title: string;
  body: string;
  imageUrl?: string;
  data?: Record<string, string>;
}

/**
 * Send notification request
 */
export interface SendNotificationRequest {
  templateId: string;         // Template ID from Firestore
  data: Record<string, any>;  // Dynamic data for template variables
  targetDevices?: string[];   // Optional: specific device IDs
  targetUsers?: string[];     // Optional: specific user IDs
  sentBy?: string;            // Admin user ID who sent (for history)
}

/**
 * Send notification response
 */
export interface SendNotificationResponse {
  success: boolean;
  message: string;
  successCount: number;
  failureCount: number;
  totalDevices: number;
  failedTokens?: string[];
}
