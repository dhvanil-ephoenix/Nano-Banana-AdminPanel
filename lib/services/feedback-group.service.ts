import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    where,
    Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
    FeedbackGroup,
    CreateFeedbackGroupInput,
    UpdateFeedbackGroupInput,
} from '@/lib/types/feedback-dynamic.types';

const COLLECTION_NAME = 'feedback_groups';

// Read

/**
 * Get all active (non-deleted) feedback groups, ordered by priority asc.
 * Each group doc contains its assignedTypes array inline.
 */
export async function getAllFeedbackGroups(): Promise<FeedbackGroup[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('isDeleted', '==', false),
            orderBy('priority', 'asc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeedbackGroup));
    } catch (error) {
        console.error('Error getting feedback groups:', error);
        throw error;
    }
}

/**
 * Get all soft-deleted feedback groups (for trash view).
 */
export async function getDeletedFeedbackGroups(): Promise<FeedbackGroup[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('isDeleted', '==', true),
            orderBy('deletedAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeedbackGroup));
    } catch (error) {
        console.error('Error getting deleted feedback groups:', error);
        throw error;
    }
}

/**
 * Get a single feedback group by ID.
 * The group doc contains its assignedTypes array inline.
 */
export async function getFeedbackGroupById(id: string): Promise<FeedbackGroup | null> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        const snap = await getDoc(ref);
        if (!snap.exists()) return null;
        return { id: snap.id, ...snap.data() } as FeedbackGroup;
    } catch (error) {
        console.error('Error getting feedback group:', error);
        throw error;
    }
}

/**
 * Get multiple feedback groups by their IDs in parallel.
 * Used by analytics to build a groupCache from a list of groupIds.
 */
export async function getFeedbackGroupsByIds(
    ids: string[]
): Promise<FeedbackGroup[]> {
    try {
        const results = await Promise.all(
            ids.map(async (id) => {
                const ref = doc(db, COLLECTION_NAME, id);
                const snap = await getDoc(ref);
                if (!snap.exists()) return null;
                return { id: snap.id, ...snap.data() } as FeedbackGroup;
            })
        );
        return results.filter((g): g is FeedbackGroup => g !== null);
    } catch (error) {
        console.error('Error getting feedback groups by ids:', error);
        throw error;
    }
}

// Create

/**
 * Create a new feedback group.
 * assignedTypes is initialized as an empty array.
 */
export async function createFeedbackGroup(data: CreateFeedbackGroupInput): Promise<string> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const docRef = await addDoc(ref, {
            name: data.name,
            description: data.description,
            isActive: data.isActive ?? true,
            priority: data.priority,
            assignedTypes: [], // Approach 2: embedded array, starts empty
            // Soft delete defaults
            isDeleted: false,
            deletedAt: null,
            deletedBy: null,
            restoredAt: null,
            restoredBy: null,
            // Audit
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
            createdBy: data.createdBy,
            updatedBy: null,
        });
        return docRef.id;
    } catch (error) {
        console.error('Error creating feedback group:', error);
        throw error;
    }
}

// Update

/**
 * Update an existing feedback group's metadata fields.
 * Does NOT touch the assignedTypes array.
 */
export async function updateFeedbackGroup(
    id: string,
    data: UpdateFeedbackGroupInput
): Promise<void> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        const updateData: Record<string, any> = { updatedAt: Timestamp.now() };
        if (data.name !== undefined) updateData.name = data.name;
        if (data.description !== undefined) updateData.description = data.description;
        if (data.isActive !== undefined) updateData.isActive = data.isActive;
        if (data.priority !== undefined) updateData.priority = data.priority;
        if (data.updatedBy !== undefined) updateData.updatedBy = data.updatedBy;
        await updateDoc(ref, updateData);
    } catch (error) {
        console.error('Error updating feedback group:', error);
        throw error;
    }
}

/**
 * Toggle the group-level isActive flag.
 */
export async function toggleFeedbackGroupActive(id: string, isActive: boolean): Promise<void> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        await updateDoc(ref, { isActive, updatedAt: Timestamp.now() });
    } catch (error) {
        console.error('Error toggling feedback group active:', error);
        throw error;
    }
}

// Soft Delete / Restore

/**
 * Soft delete a feedback group.
 * The assignedTypes array stays intact inside the doc.
 * Mobile app checks group.isActive before reading assignedTypes.
 * No cascade needed — 1 write only.
 */
export async function softDeleteFeedbackGroup(id: string, deletedBy: string): Promise<void> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        await updateDoc(ref, {
            isDeleted: true,
            deletedAt: Timestamp.now(),
            deletedBy,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error soft deleting feedback group:', error);
        throw error;
    }
}

/**
 * Restore a soft-deleted feedback group.
 * The assignedTypes array is already intact inside the doc.
 * No cascade needed — 1 write only.
 */
export async function restoreFeedbackGroup(id: string, restoredBy: string): Promise<void> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        await updateDoc(ref, {
            isDeleted: false,
            restoredAt: Timestamp.now(),
            restoredBy,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error restoring feedback group:', error);
        throw error;
    }
}

/**
 * Permanently delete a feedback group.
 * The assignedTypes array is deleted with the doc automatically.
 * No separate collection cleanup needed — 1 delete only.
 */
export async function permanentlyDeleteFeedbackGroup(id: string): Promise<void> {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
        console.error('Error permanently deleting feedback group:', error);
        throw error;
    }
}
