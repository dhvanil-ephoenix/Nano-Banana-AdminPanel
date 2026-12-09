import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    collection,
    getDocs,
    increment,
    Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { UserFeedbackState } from '@/lib/types/feedback-dynamic.types';

const USERS_COLLECTION = 'users';
const FEEDBACK_STATE_SUBCOLLECTION = 'feedbackState';

// ─────────────────────────────────────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get the trigger state for a specific user + type.
 * Returns null if no state exists yet (first time).
 * Path: users/{userId}/feedbackState/{typeId}
 */
export async function getUserFeedbackState(
    userId: string,
    typeId: string
): Promise<UserFeedbackState | null> {
    try {
        const ref = doc(
            db,
            USERS_COLLECTION,
            userId,
            FEEDBACK_STATE_SUBCOLLECTION,
            typeId
        );
        const snap = await getDoc(ref);
        if (!snap.exists()) return null;
        return snap.data() as UserFeedbackState;
    } catch (error) {
        console.error('Error getting user feedback state:', error);
        throw error;
    }
}

/**
 * Get all feedback states for a user (all types).
 * Used on app start to sync local cache from Firestore.
 * Path: users/{userId}/feedbackState/
 */
export async function getAllUserFeedbackStates(
    userId: string
): Promise<UserFeedbackState[]> {
    try {
        const ref = collection(
            db,
            USERS_COLLECTION,
            userId,
            FEEDBACK_STATE_SUBCOLLECTION
        );
        const snapshot = await getDocs(ref);
        return snapshot.docs.map((d) => d.data() as UserFeedbackState);
    } catch (error) {
        console.error('Error getting all user feedback states:', error);
        throw error;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Called when feedback is SHOWN to the user.
 * Increments totalShownCount atomically and updates lastShownAt.
 * Creates the doc if it doesn't exist yet (first time).
 * Path: users/{userId}/feedbackState/{typeId}
 */
export async function recordFeedbackShown(
    userId: string,
    typeId: string
): Promise<void> {
    try {
        const ref = doc(
            db,
            USERS_COLLECTION,
            userId,
            FEEDBACK_STATE_SUBCOLLECTION,
            typeId
        );
        const snap = await getDoc(ref);

        if (!snap.exists()) {
            // First time — create the doc
            const newState: UserFeedbackState = {
                typeId,
                eventFireCount: 0,   // mobile manages this locally
                totalShownCount: 1,
                lastShownAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
            };
            await setDoc(ref, newState);
        } else {
            // Already exists — increment atomically
            await updateDoc(ref, {
                totalShownCount: increment(1),
                lastShownAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
            });
        }
    } catch (error) {
        console.error('Error recording feedback shown:', error);
        throw error;
    }
}

/**
 * Sync the local eventFireCount back to Firestore.
 * Called periodically or on app background to persist the counter.
 * Path: users/{userId}/feedbackState/{typeId}
 */
export async function syncEventFireCount(
    userId: string,
    typeId: string,
    eventFireCount: number
): Promise<void> {
    try {
        const ref = doc(
            db,
            USERS_COLLECTION,
            userId,
            FEEDBACK_STATE_SUBCOLLECTION,
            typeId
        );
        const snap = await getDoc(ref);

        if (!snap.exists()) {
            // Create with current count
            await setDoc(ref, {
                typeId,
                eventFireCount,
                totalShownCount: 0,
                lastShownAt: null,
                updatedAt: Timestamp.now(),
            });
        } else {
            await updateDoc(ref, {
                eventFireCount,
                updatedAt: Timestamp.now(),
            });
        }
    } catch (error) {
        console.error('Error syncing event fire count:', error);
        throw error;
    }
}
