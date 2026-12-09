import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy,
  limit,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { NotificationHistory, NotificationRecipient } from '@/lib/types/notification-history.types';

const COLLECTION_NAME = 'notification_history';

/**
 * Get all notification history
 */
export async function getAllNotificationHistory(
  limitCount: number = 50
): Promise<NotificationHistory[]> {
  try {
    const historyRef = collection(db, COLLECTION_NAME);
    const q = query(
      historyRef,
      orderBy('sentAt', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    
    const history: NotificationHistory[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as NotificationHistory));
    
    return history;
  } catch (error) {
    console.error('Error getting notification history:', error);
    throw error;
  }
}

/**
 * Get notification history by template ID
 */
export async function getNotificationHistoryByTemplate(
  templateId: string,
  limitCount: number = 20
): Promise<NotificationHistory[]> {
  try {
    const historyRef = collection(db, COLLECTION_NAME);
    const q = query(
      historyRef,
      where('templateId', '==', templateId),
      orderBy('sentAt', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    
    const history: NotificationHistory[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as NotificationHistory));
    
    return history;
  } catch (error) {
    console.error('Error getting notification history by template:', error);
    throw error;
  }
}

/**
 * Get notification history by admin user
 */
export async function getNotificationHistoryByUser(
  userId: string,
  limitCount: number = 20
): Promise<NotificationHistory[]> {
  try {
    const historyRef = collection(db, COLLECTION_NAME);
    const q = query(
      historyRef,
      where('sentBy', '==', userId),
      orderBy('sentAt', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    
    const history: NotificationHistory[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as NotificationHistory));
    
    return history;
  } catch (error) {
    console.error('Error getting notification history by user:', error);
    throw error;
  }
}

/**
 * Get notification history statistics
 */
export async function getNotificationStatistics(): Promise<{
  totalSent: number;
  totalSuccess: number;
  totalFailed: number;
  successRate: number;
}> {
  try {
    const historyRef = collection(db, COLLECTION_NAME);
    const querySnapshot = await getDocs(historyRef);
    
    let totalSent = 0;
    let totalSuccess = 0;
    let totalFailed = 0;
    
    querySnapshot.docs.forEach((doc) => {
      const data = doc.data() as NotificationHistory;
      totalSent += data.targetCount || 0;
      totalSuccess += data.successCount || 0;
      totalFailed += data.failureCount || 0;
    });
    
    const successRate = totalSent > 0 ? (totalSuccess / totalSent) * 100 : 0;
    
    return {
      totalSent,
      totalSuccess,
      totalFailed,
      successRate: Math.round(successRate * 100) / 100,
    };
  } catch (error) {
    console.error('Error getting notification statistics:', error);
    throw error;
  }
}

/**
 * Get notification history by ID
 */
export async function getNotificationHistoryById(
  historyId: string
): Promise<NotificationHistory | null> {
  try {
    const historyRef = doc(db, COLLECTION_NAME, historyId);
    const historyDoc = await getDoc(historyRef);
    
    if (!historyDoc.exists()) {
      return null;
    }
    
    return {
      id: historyDoc.id,
      ...historyDoc.data(),
    } as NotificationHistory;
  } catch (error) {
    console.error('Error getting notification history by ID:', error);
    throw error;
  }
}

/**
 * Get recipients (devices) for a notification
 */
export async function getNotificationRecipients(
  historyId: string
): Promise<NotificationRecipient[]> {
  try {
    const recipientsRef = collection(db, COLLECTION_NAME, historyId, 'recipients');
    const querySnapshot = await getDocs(recipientsRef);
    
    const recipients: NotificationRecipient[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
    } as NotificationRecipient));
    
    return recipients;
  } catch (error) {
    console.error('Error getting notification recipients:', error);
    throw error;
  }
}
