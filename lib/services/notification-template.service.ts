import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { NotificationTemplate } from '@/lib/types/notification.types';

const COLLECTION_NAME = 'notification_templates';

/**
 * Get all active notification templates (not deleted)
 */
export async function getActiveNotificationTemplates(): Promise<NotificationTemplate[]> {
  try {
    const templatesRef = collection(db, COLLECTION_NAME);
    const q = query(
      templatesRef,
      where('isActive', '==', true),
      where('isDeleted', '==', false),
      orderBy('order', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    
    const templates: NotificationTemplate[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as NotificationTemplate));
    
    return templates;
  } catch (error) {
    console.error('Error getting notification templates:', error);
    throw error;
  }
}

/**
 * Get notification template by ID
 */
export async function getNotificationTemplateById(
  templateId: string
): Promise<NotificationTemplate | null> {
  try {
    const templatesRef = collection(db, COLLECTION_NAME);
    const querySnapshot = await getDocs(templatesRef);
    
    const doc = querySnapshot.docs.find(d => d.id === templateId);
    
    if (!doc) {
      return null;
    }
    
    return {
      id: doc.id,
      ...doc.data(),
    } as NotificationTemplate;
  } catch (error) {
    console.error('Error getting notification template:', error);
    return null;
  }
}

/**
 * Get notification template by type
 */
export async function getNotificationTemplateByType(
  type: string
): Promise<NotificationTemplate | null> {
  try {
    const templatesRef = collection(db, COLLECTION_NAME);
    const q = query(
      templatesRef,
      where('type', '==', type),
      where('isActive', '==', true)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as NotificationTemplate;
  } catch (error) {
    console.error('Error getting notification template by type:', error);
    return null;
  }
}

/**
 * Create a new notification template
 */
export async function createNotificationTemplate(
  templateData: Partial<NotificationTemplate>,
  userId: string
): Promise<string> {
  try {
    const templatesRef = collection(db, COLLECTION_NAME);
    
    const newTemplate = {
      ...templateData,
      isActive: true,
      isDeleted: false,
      order: 0,
      createdBy: userId,
      createdAt: serverTimestamp(),
    };
    
    const docRef = await addDoc(templatesRef, newTemplate);
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification template:', error);
    throw error;
  }
}

/**
 * Update an existing notification template
 */
export async function updateNotificationTemplate(
  templateId: string,
  templateData: Partial<NotificationTemplate>,
  userId: string
): Promise<void> {
  try {
    const templateRef = doc(db, COLLECTION_NAME, templateId);
    
    const updateData = {
      ...templateData,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    };
    
    await updateDoc(templateRef, updateData);
  } catch (error) {
    console.error('Error updating notification template:', error);
    throw error;
  }
}

/**
 * Soft delete a notification template
 */
export async function deleteNotificationTemplate(
  templateId: string,
  userId: string
): Promise<void> {
  try {
    const templateRef = doc(db, COLLECTION_NAME, templateId);
    
    await updateDoc(templateRef, {
      isDeleted: true,
      deletedAt: serverTimestamp(),
      deletedBy: userId,
    });
  } catch (error) {
    console.error('Error deleting notification template:', error);
    throw error;
  }
}

/**
 * Restore a deleted notification template
 */
export async function restoreNotificationTemplate(
  templateId: string
): Promise<void> {
  try {
    const templateRef = doc(db, COLLECTION_NAME, templateId);
    
    await updateDoc(templateRef, {
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
    });
  } catch (error) {
    console.error('Error restoring notification template:', error);
    throw error;
  }
}

/**
 * Permanently delete a notification template
 */
export async function permanentlyDeleteNotificationTemplate(
  templateId: string
): Promise<void> {
  try {
    const templateRef = doc(db, COLLECTION_NAME, templateId);
    await deleteDoc(templateRef);
  } catch (error) {
    console.error('Error permanently deleting notification template:', error);
    throw error;
  }
}

/**
 * Get all deleted notification templates
 */
export async function getDeletedNotificationTemplates(): Promise<NotificationTemplate[]> {
  try {
    const templatesRef = collection(db, COLLECTION_NAME);
    const q = query(
      templatesRef,
      where('isDeleted', '==', true),
      orderBy('deletedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    
    const templates: NotificationTemplate[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as NotificationTemplate));
    
    return templates;
  } catch (error) {
    console.error('Error getting deleted notification templates:', error);
    throw error;
  }
}
