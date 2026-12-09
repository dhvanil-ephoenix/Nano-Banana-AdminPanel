import { Timestamp } from 'firebase/firestore';
import { NotificationTemplateType } from './notification.types';
import { ImageMap } from './common.types';

/**
 * Notification history (for tracking sent notifications)
 * Collection: notification_history
 */
export interface NotificationHistory {
  id: string;
  templateId: string;
  templateName: string;
  templateType: NotificationTemplateType;
  title: string;              // Final notification title (after variable replacement)
  body: string;               // Final notification body (after variable replacement)
  imageUrl?: string;          // Image URL if included
  data: Record<string, any>;  // Data used for variable replacement
  targetCount: number;        // Total devices targeted
  successCount: number;       // Successfully sent
  failureCount: number;       // Failed to send
  failedTokens?: string[];    // List of failed FCM tokens
  sentAt: Timestamp;
  sentBy: string;             // Admin user ID who sent
}

/**
 * Notification recipient (stored in subcollection)
 * Collection: notification_history/{id}/recipients
 */
export interface NotificationRecipient {
  deviceId: string;
  userId: string;
  email: string;
  name: string;
  photoURL?: string; // Legacy - use image instead
  image?: ImageMap;
  deviceInfo: {
    model: string;
    os: string;
    appVersion: string;
  } | null;
  accountCount: number;
}
