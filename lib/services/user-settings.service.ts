import {
    doc,
    getDoc,
    updateDoc,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';

const COLLECTION_NAME = 'users';

const DEFAULT_PREFERENCES = {
    imageGeneration: true,
    contentUpdate: true,
};

/**
 * Get user notification preferences from the user document
 */
export async function getUserNotificationPreferences(userId: string): Promise<Record<string, boolean>> {
    try {
        const userDocRef = doc(db, COLLECTION_NAME, userId);
        const userSnapshot = await getDoc(userDocRef);

        if (userSnapshot.exists()) {
            const userData = userSnapshot.data();
            return userData.notificationPreferences || DEFAULT_PREFERENCES;
        }

        return DEFAULT_PREFERENCES;
    } catch (error) {
        console.error('Error fetching notification preferences:', error);
        return DEFAULT_PREFERENCES;
    }
}

/**
 * Update user notification preferences on the user document
 */
export async function updateUserNotificationPreferences(
    userId: string,
    preferences: Record<string, boolean>
): Promise<void> {
    try {
        const userDocRef = doc(db, COLLECTION_NAME, userId);
        await updateDoc(userDocRef, {
            notificationPreferences: preferences,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error updating notification preferences:', error);
        throw error;
    }
}
