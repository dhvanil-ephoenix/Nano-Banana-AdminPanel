import { admin, adminDb } from '@/config/firebase-admin';
import {
  NotificationPayload,
  SendNotificationRequest,
  SendNotificationResponse,
} from '@/lib/types/notification.types';

const USERS_COLLECTION = 'users';
const DEVICES_COLLECTION = 'devices';
const NOTIFICATION_TEMPLATES_COLLECTION = 'notification_templates';
const NOTIFICATION_HISTORY_COLLECTION = 'notification_history';
const RECIPIENTS_SUBCOLLECTION = 'recipients';

/**
 * Replace template variables with actual data
 * Supports {{variable}} syntax
 */
function replaceTemplateVariables(template: string, data: Record<string, any>): string {
  let result = template;

  // Replace {{variable}} with data[variable] (handling spaces around variable name)
  Object.keys(data).forEach(key => {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`{{\\s*${escapedKey}\\s*}}`, 'g');
    result = result.replace(regex, data[key] || '');
  });

  // Handle conditional sections {{#variable}}...{{/variable}}
  // If variable exists, show content; otherwise remove section
  Object.keys(data).forEach(key => {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const conditionalRegex = new RegExp(`{{\\s*#${escapedKey}\\s*}}(.*?){{\\s*/${escapedKey}\\s*}}`, 'gs');
    result = result.replace(conditionalRegex, (match, content) => {
      const innerRegex = new RegExp(`{{\\s*${escapedKey}\\s*}}`, 'g');
      return data[key] ? content.replace(innerRegex, data[key]) : '';
    });
  });

  // Clean up any remaining template syntax
  result = result.replace(/{{\s*#.*?\s*}}/g, '');
  result = result.replace(/{{\s*\/.*?\s*}}/g, '');
  result = result.replace(/{{\s*[^#\/{}]+?\s*}}/g, '');

  return result.trim();
}

/**
 * Get notification template from Firestore
 */
async function getTemplate(templateId: string): Promise<any | null> {
  try {
    const templateDoc = await adminDb
      .collection(NOTIFICATION_TEMPLATES_COLLECTION)
      .doc(templateId)
      .get();

    if (!templateDoc.exists) {
      console.error(`Template not found: ${templateId}`);
      return null;
    }

    return {
      id: templateDoc.id,
      ...templateDoc.data(),
    };
  } catch (error) {
    console.error('Error fetching template:', error);
    return null;
  }
}

/**
 * Build notification payload from template and data
 */
async function buildNotificationPayload(
  templateId: string,
  data: Record<string, any>
): Promise<NotificationPayload | null> {
  try {
    const template = await getTemplate(templateId);

    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    // Replace variables in title and body
    const title = replaceTemplateVariables(template.title, data);
    const body = template.body ? replaceTemplateVariables(template.body, data) : (data.customMessage || '');

    // Build data payload
    const notificationData: Record<string, string> = {
      type: template.type,
      templateId: template.id,
    };

    // Add all data fields as strings
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        notificationData[key] = String(data[key]);
      }
    });

    // Get valid image URL
    const getImageUrl = () => {
      // Helper function to validate URL
      const isValidImageUrl = (url: string | undefined | null): boolean => {
        if (!url || typeof url !== 'string') return false;

        const trimmed = url.trim();
        if (trimmed === '') return false;

        // Check if URL starts with https:// or http://
        const hasProtocol = /^https?:\/\//i.test(trimmed);
        if (!hasProtocol) return false;

        // Additional validation: check if it's a valid URL
        try {
          new URL(trimmed);
          return true;
        } catch {
          return false;
        }
      };

      const promptImage = data.promptImageUrl;
      const categoryImage = data.categoryIcon;

      // Prefer prompt image over category image
      if (isValidImageUrl(promptImage)) {
        return promptImage.trim();
      }

      if (isValidImageUrl(categoryImage)) {
        return categoryImage.trim();
      }

      return undefined;
    };

    return {
      title,
      body,
      imageUrl: getImageUrl(),
      data: notificationData,
    };
  } catch (error) {
    console.error('Error building notification payload:', error);
    return null;
  }
}


/**
 * Get all FCM tokens from devices collection, filtered by user preferences
 */
async function getAllFCMTokens(templateType?: string): Promise<string[]> {
  try {
    // 1. Fetch all devices and users in bulk to minimize reads
    const [devicesSnapshot, usersSnapshot] = await Promise.all([
      adminDb.collection(DEVICES_COLLECTION).get(),
      adminDb.collection(USERS_COLLECTION).where('isDeleted', '==', false).get()
    ]);

    // 2. Create a map of user ID to their notification preferences
    const userPrefsMap = new Map<string, any>();
    usersSnapshot.forEach(doc => {
      userPrefsMap.set(doc.id, doc.data().notificationPreferences || {});
    });

    const tokens: string[] = [];
    const prefType = (templateType === 'new_prompt' || templateType === 'new_category')
      ? 'contentUpdate'
      : (templateType === 'image_generation' ? 'imageGeneration' : null);

    // 3. Filter device tokens based on ACTIVE user preferences
    for (const doc of devicesSnapshot.docs) {
      const device = doc.data();
      if (device.fcmToken && typeof device.fcmToken === 'string') {
        // Find the ACTIVE user on this device (matching lastLoginAt)
        let activeUserId: string | null = null;
        if (device.accounts && Array.isArray(device.accounts) && device.lastLoginAt) {
          const deviceLastLogin = device.lastLoginAt.toMillis?.() || 0;

          const activeAccount = device.accounts.find((acc: any) => {
            const accLastLogin = acc.lastLoginAt?.toMillis?.() || 0;
            return accLastLogin === deviceLastLogin && accLastLogin !== 0;
          });

          if (activeAccount) {
            activeUserId = activeAccount.userId;
          }
        }

        if (activeUserId) {
          // If we found an active user, check THEIR preferences
          const prefs = userPrefsMap.get(activeUserId);
          if (!prefType || !prefs || prefs[prefType] !== false) {
            tokens.push(device.fcmToken);
          }
        } else if (!prefType) {
          // If no specific preference check is needed and no active user found, 
          // we could still send to the device, but the user requested strict logic.
          // For safety/legacy, we might skip or include. Given the user's request:
          // "Send to All Users... only it send the valid user to the notification"
          // We only send if there is a valid (active) user.
        }
      }
    }

    console.log(`Found ${tokens.length} filtered FCM tokens from ${devicesSnapshot.size} devices`);
    return tokens;
  } catch (error) {
    console.error('Error fetching FCM tokens:', error);
    throw error;
  }
}

/**
 * Get FCM tokens for specific devices
 */
async function getFCMTokensByDeviceIds(deviceIds: string[]): Promise<string[]> {
  try {
    const tokens: string[] = [];

    for (const deviceId of deviceIds) {
      const deviceDoc = await adminDb.collection(DEVICES_COLLECTION).doc(deviceId).get();
      if (deviceDoc.exists) {
        const device = deviceDoc.data();
        if (device?.fcmToken) {
          tokens.push(device.fcmToken);
        }
      }
    }

    console.log(`Found ${tokens.length} FCM tokens for ${deviceIds.length} devices`);
    return tokens;
  } catch (error) {
    console.error('Error fetching FCM tokens by device IDs:', error);
    throw error;
  }
}

/**
 * Get FCM tokens for specific users, filtered by preferences
 */
async function getFCMTokensByUserIds(userIds: string[], templateType?: string): Promise<string[]> {
  try {
    // 1. Fetch all devices to check active user status
    // 2. Fetch relevant user docs for preferences in bulk
    const [devicesSnapshot, usersSnapshot] = await Promise.all([
      adminDb.collection(DEVICES_COLLECTION).get(),
      adminDb.collection(USERS_COLLECTION).where(admin.firestore.FieldPath.documentId(), 'in', userIds.slice(0, 10)).get()
    ]);

    // Map preferences for the targeted users
    const userPrefsMap = new Map<string, any>();
    usersSnapshot.forEach(doc => {
      userPrefsMap.set(doc.id, doc.data().notificationPreferences || {});
    });

    const tokens: string[] = [];
    const prefType = (templateType === 'new_prompt' || templateType === 'new_category')
      ? 'contentUpdate'
      : (templateType === 'image_generation' ? 'imageGeneration' : null);

    for (const doc of devicesSnapshot.docs) {
      const device = doc.data();
      if (device.fcmToken && device.accounts && Array.isArray(device.accounts) && device.lastLoginAt) {
        // Find the ACTIVE user on this device
        const deviceLastLogin = device.lastLoginAt.toMillis?.() || 0;
        const activeAccount = device.accounts.find((acc: any) => {
          const accLastLogin = acc.lastLoginAt?.toMillis?.() || 0;
          return accLastLogin === deviceLastLogin && accLastLogin !== 0;
        });

        if (activeAccount && userIds.includes(activeAccount.userId)) {
          // Targeted user is ACTIVE on this device
          const prefs = userPrefsMap.get(activeAccount.userId);

          if (!prefType || !prefs || prefs[prefType] !== false) {
            tokens.push(device.fcmToken);
          }
        }
      }
    }

    console.log(`Found ${tokens.length} filtered FCM tokens for ${userIds.length} users`);
    return tokens;
  } catch (error) {
    console.error('Error fetching FCM tokens by user IDs:', error);
    throw error;
  }
}

/**
 * Remove invalid FCM tokens from devices
 */
async function removeInvalidTokens(invalidTokens: string[]): Promise<void> {
  try {
    if (invalidTokens.length === 0) return;

    const devicesSnapshot = await adminDb.collection(DEVICES_COLLECTION).get();

    const batch = adminDb.batch();
    let updateCount = 0;

    devicesSnapshot.forEach((doc) => {
      const device = doc.data();
      if (device.fcmToken && invalidTokens.includes(device.fcmToken)) {
        batch.update(doc.ref, {
          fcmToken: admin.firestore.FieldValue.delete()
        });
        updateCount++;
      }
    });

    if (updateCount > 0) {
      await batch.commit();
      console.log(`Removed ${updateCount} invalid FCM tokens from database`);
    }
  } catch (error) {
    console.error('Error removing invalid tokens:', error);
  }
}

/**
 * Save notification to history
 */
async function saveNotificationHistory(
  template: any,
  payload: NotificationPayload,
  data: Record<string, any>,
  result: {
    totalDevices: number;
    successCount: number;
    failureCount: number;
    failedTokens?: string[];
  },
  sentBy: string,
  targetDeviceIds: string[]
): Promise<void> {
  try {
    const historyData = {
      templateId: template.id,
      templateName: template.name,
      templateType: template.type,
      title: payload.title,
      body: payload.body,
      imageUrl: payload.imageUrl || null,
      data: data,
      targetCount: result.totalDevices,
      successCount: result.successCount,
      failureCount: result.failureCount,
      failedTokens: result.failedTokens || null,
      sentAt: admin.firestore.Timestamp.now(),
      sentBy: sentBy,
    };

    const historyRef = await adminDb.collection(NOTIFICATION_HISTORY_COLLECTION).add(historyData);
    console.log('Notification history saved:', historyRef.id);

    // Save only last logged-in account to subcollection
    if (targetDeviceIds.length > 0) {
      const batch = adminDb.batch();

      for (const deviceId of targetDeviceIds) {
        try {
          const deviceDoc = await adminDb.collection(DEVICES_COLLECTION).doc(deviceId).get();
          if (deviceDoc.exists) {
            const deviceData = deviceDoc.data();

            // Find the last logged-in account
            let lastAccount = null;
            if (deviceData?.accounts && Array.isArray(deviceData.accounts)) {
              lastAccount = deviceData.accounts.find((account: any) => {
                const accountLastLogin = account.lastLoginAt?.toMillis?.() || 0;
                const deviceLastLogin = deviceData.lastLoginAt?.toMillis?.() || 0;
                return accountLastLogin === deviceLastLogin;
              });

              // Fallback to first account if no match
              if (!lastAccount && deviceData.accounts.length > 0) {
                lastAccount = deviceData.accounts[0];
              }
            }

            if (lastAccount) {
              const recipientRef = historyRef.collection(RECIPIENTS_SUBCOLLECTION).doc(deviceId);
              batch.set(recipientRef, {
                deviceId: deviceId,
                userId: lastAccount.userId,
                email: lastAccount.email,
                name: lastAccount.name,
                photoURL: lastAccount.photoURL,
                deviceInfo: deviceData?.deviceInfo || null,
                accountCount: deviceData?.accountCount || 0,
              });
            }
          }
        } catch (error) {
          console.error(`Error fetching device ${deviceId}:`, error);
        }
      }

      await batch.commit();
      console.log(`Saved ${targetDeviceIds.length} recipients to subcollection`);
    }
  } catch (error) {
    console.error('Error saving notification history:', error);
    // Don't throw error - history saving failure shouldn't fail the notification
  }
}

/**
 * Send push notifications to multiple devices using FCM
 */
export async function sendPushNotification(
  request: SendNotificationRequest,
  sentByEmail?: string,
  sentByName?: string
): Promise<SendNotificationResponse> {
  try {
    // Build notification payload from template
    const payload = await buildNotificationPayload(request.templateId, request.data);

    if (!payload) {
      return {
        success: false,
        message: 'Failed to build notification payload. Template may not exist.',
        successCount: 0,
        failureCount: 0,
        totalDevices: 0,
      };
    }

    // Get target FCM tokens
    let tokens: string[] = [];
    const template = await getTemplate(request.templateId);
    const templateType = template?.type;

    if (request.targetDevices && request.targetDevices.length > 0) {
      // Send to specific devices (skipping preference check as it's targeted)
      tokens = await getFCMTokensByDeviceIds(request.targetDevices);
    } else if (request.targetUsers && request.targetUsers.length > 0) {
      // Send to specific users
      tokens = await getFCMTokensByUserIds(request.targetUsers, templateType);
    } else {
      // Send to all devices
      tokens = await getAllFCMTokens(templateType);
    }

    if (tokens.length === 0) {
      return {
        success: false,
        message: 'No FCM tokens found. Make sure devices have registered their tokens.',
        successCount: 0,
        failureCount: 0,
        totalDevices: 0,
      };
    }

    console.log(`Sending notification to ${tokens.length} devices...`);

    // Firebase Admin SDK supports up to 500 tokens per request
    // Split tokens into chunks of 500
    const CHUNK_SIZE = 500;
    const tokenChunks: string[][] = [];
    for (let i = 0; i < tokens.length; i += CHUNK_SIZE) {
      tokenChunks.push(tokens.slice(i, i + CHUNK_SIZE));
    }

    let totalSuccessCount = 0;
    let totalFailureCount = 0;
    const failedTokens: string[] = [];

    // Send notifications in chunks
    for (let chunkIndex = 0; chunkIndex < tokenChunks.length; chunkIndex++) {
      const tokenChunk = tokenChunks[chunkIndex];

      console.log(`Sending chunk ${chunkIndex + 1}/${tokenChunks.length} (${tokenChunk.length} tokens)...`);

      const message: admin.messaging.MulticastMessage = {
        notification: {
          title: payload.title,
          body: payload.body,
          // Don't include imageUrl in common notification - use platform-specific instead
        },
        data: payload.data || {},
        tokens: tokenChunk,
        // Android specific options
        android: {
          priority: 'high',
          notification: {
            sound: 'default',
            channelId: 'default',
            priority: 'high',
            defaultSound: true,
            defaultVibrateTimings: true,
            // Add imageUrl for Android (must be in android.notification)
            ...(payload.imageUrl && { imageUrl: payload.imageUrl }),
          },
        },
        // iOS specific options
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
              contentAvailable: true,
              // Required for images on iOS
              ...(payload.imageUrl && { 'mutable-content': 1 }),
            },
          },
          // Add image for iOS (must be in fcmOptions.imageUrl)
          ...(payload.imageUrl && {
            fcmOptions: {
              imageUrl: payload.imageUrl,
            },
          }),
        },
        // Web specific options
        ...(payload.imageUrl && {
          webpush: {
            headers: {
              image: payload.imageUrl,
            },
          },
        }),
      };

      try {
        const response = await admin.messaging().sendEachForMulticast(message);

        totalSuccessCount += response.successCount;
        totalFailureCount += response.failureCount;

        console.log(`Chunk ${chunkIndex + 1} results: ${response.successCount} success, ${response.failureCount} failed`);

        // Collect failed tokens
        if (response.failureCount > 0) {
          response.responses.forEach((resp, idx) => {
            if (!resp.success) {
              failedTokens.push(tokenChunk[idx]);

              // Log error details
              if (resp.error) {
                console.error(`Token ${idx} failed:`, resp.error.code, resp.error.message);
              }
            }
          });
        }
      } catch (error) {
        console.error('Error sending notification chunk:', error);
        totalFailureCount += tokenChunk.length;
        failedTokens.push(...tokenChunk);
      }
    }

    // Remove invalid tokens from database
    if (failedTokens.length > 0) {
      console.log(`Cleaning up ${failedTokens.length} invalid tokens...`);
      await removeInvalidTokens(failedTokens);
    }

    const successMessage = totalSuccessCount > 0
      ? `Successfully sent ${totalSuccessCount} notification${totalSuccessCount > 1 ? 's' : ''}`
      : 'No notifications were sent successfully';

    const failureMessage = totalFailureCount > 0
      ? `, ${totalFailureCount} failed`
      : '';

    const result = {
      success: totalSuccessCount > 0,
      message: successMessage + failureMessage,
      successCount: totalSuccessCount,
      failureCount: totalFailureCount,
      totalDevices: tokens.length,
      failedTokens: failedTokens.length > 0 ? failedTokens : undefined,
    };

    // Save to notification history
    if (template && request.sentBy) {
      // Get device IDs that received the notification
      const targetDeviceIds: string[] = [];

      // Collect device IDs from FCM tokens
      try {
        const devicesSnapshot = await adminDb.collection(DEVICES_COLLECTION).get();
        const tokenToDeviceMap = new Map<string, string>();

        devicesSnapshot.forEach((doc) => {
          const device = doc.data();
          if (device.fcmToken) {
            tokenToDeviceMap.set(device.fcmToken, doc.id);
          }
        });

        // Map successful tokens to device IDs
        tokens.forEach((token) => {
          const deviceId = tokenToDeviceMap.get(token);
          if (deviceId && !failedTokens.includes(token)) {
            targetDeviceIds.push(deviceId);
          }
        });
      } catch (error) {
        console.error('Error mapping tokens to device IDs:', error);
      }

      await saveNotificationHistory(
        template,
        payload,
        request.data,
        {
          totalDevices: tokens.length,
          successCount: totalSuccessCount,
          failureCount: totalFailureCount,
          failedTokens: failedTokens.length > 0 ? failedTokens : undefined,
        },
        request.sentBy,
        targetDeviceIds
      );
    }

    return result;
  } catch (error: any) {
    console.error('Error sending push notification:', error);
    return {
      success: false,
      message: error.message || 'Failed to send notifications',
      successCount: 0,
      failureCount: 0,
      totalDevices: 0,
    };
  }
}

