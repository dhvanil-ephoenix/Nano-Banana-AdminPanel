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
    FeedbackType,
    CreateFeedbackTypeInput,
    UpdateFeedbackTypeInput,
    GroupTypeEntry,
} from '@/lib/types/feedback-dynamic.types';

const COLLECTION_NAME = 'feedback_types';
const GROUPS_COLLECTION = 'feedback_groups'; // Used for cascade updates on assignedTypes array

//  Read 

/**
 * Get all active (non-deleted) feedback types - global library
 */
export async function getAllFeedbackTypes(): Promise<FeedbackType[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('isDeleted', '==', false),
            orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeedbackType));
    } catch (error) {
        console.error('Error getting feedback types:', error);
        throw error;
    }
}

/**
 * Get all soft-deleted feedback types (for trash view)
 */
export async function getDeletedFeedbackTypes(): Promise<FeedbackType[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('isDeleted', '==', true),
            orderBy('deletedAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeedbackType));
    } catch (error) {
        console.error('Error getting deleted feedback types:', error);
        throw error;
    }
}

/**
 * Get a single feedback type by ID
 */
export async function getFeedbackTypeById(id: string): Promise<FeedbackType | null> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        const snap = await getDoc(ref);
        if (!snap.exists()) return null;
        return { id: snap.id, ...snap.data() } as FeedbackType;
    } catch (error) {
        console.error('Error getting feedback type:', error);
        throw error;
    }
}

/**
 * Get feedback types by trigger event
 */
export async function getFeedbackTypesByTriggerEvent(
    event: string
): Promise<FeedbackType[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('isDeleted', '==', false),
            where('trigger.event', '==', event),
            orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeedbackType));
    } catch (error) {
        console.error('Error getting feedback types by event:', error);
        throw error;
    }
}

//  Create 

/**
 * Create a new feedback type
 */
export async function createFeedbackType(data: CreateFeedbackTypeInput): Promise<string> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const docRef = await addDoc(ref, {
            key: data.key || '',
            name: data.name,
            isActive: data.isActive ?? true,
            trigger: data.trigger,
            display: data.display,
            appLocation: data.appLocation,
            flow: data.flow,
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
        console.error('Error creating feedback type:', error);
        throw error;
    }
}

//  Update 

/**
 * Update an existing feedback type
 */
export async function updateFeedbackType(
    id: string,
    data: UpdateFeedbackTypeInput
): Promise<void> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        const updateData: Record<string, any> = { updatedAt: Timestamp.now() };
        if (data.key !== undefined) updateData.key = data.key;
        if (data.name !== undefined) updateData.name = data.name;
        if (data.isActive !== undefined) updateData.isActive = data.isActive;
        if (data.trigger !== undefined) updateData.trigger = data.trigger;
        if (data.display !== undefined) updateData.display = data.display;
        if (data.appLocation !== undefined) updateData.appLocation = data.appLocation;
        if (data.flow !== undefined) updateData.flow = data.flow;
        if (data.updatedBy !== undefined) updateData.updatedBy = data.updatedBy;
        await updateDoc(ref, updateData);
    } catch (error) {
        console.error('Error updating feedback type:', error);
        throw error;
    }
}

/**
 * Toggle active status
 */
export async function toggleFeedbackTypeActive(id: string, isActive: boolean): Promise<void> {
    try {
        const ref = doc(db, COLLECTION_NAME, id);
        await updateDoc(ref, { isActive, updatedAt: Timestamp.now() });
    } catch (error) {
        console.error('Error toggling feedback type active:', error);
        throw error;
    }
}

//  Soft Delete / Restore 

/**
 * Soft delete a feedback type.
 * Cascade: sets isActive=false for this typeId in every group's assignedTypes array.
 * Reads 1 query (all groups) + N writes (groups that contain this type).
 */
export async function softDeleteFeedbackType(id: string, deletedBy: string): Promise<void> {
    try {
        // 1. Soft delete the type doc
        const ref = doc(db, COLLECTION_NAME, id);
        await updateDoc(ref, {
            isDeleted: true,
            deletedAt: Timestamp.now(),
            deletedBy,
            updatedAt: Timestamp.now(),
        });

        // 2. Cascade: deactivate this typeId in every group's assignedTypes array
        const groupsRef = collection(db, GROUPS_COLLECTION);
        const q = query(groupsRef, where('isDeleted', '==', false));
        const snapshot = await getDocs(q);

        await Promise.all(
            snapshot.docs.map(async (groupDoc) => {
                const entries: GroupTypeEntry[] = groupDoc.data().assignedTypes ?? [];
                const hasType = entries.some((e) => e.typeId === id);
                if (!hasType) return; // skip groups that don't have this type
                const updated = entries.map((e) =>
                    e.typeId === id ? { ...e, isActive: false } : e
                );
                await updateDoc(doc(db, GROUPS_COLLECTION, groupDoc.id), {
                    assignedTypes: updated,
                    updatedAt: Timestamp.now(),
                });
            })
        );
    } catch (error) {
        console.error('Error soft deleting feedback type:', error);
        throw error;
    }
}

/**
 * Restore a soft-deleted feedback type.
 * Cascade: sets isActive=true for this typeId in every group's assignedTypes array.
 * Reads 1 query (all groups) + N writes (groups that contain this type).
 */
export async function restoreFeedbackType(id: string, restoredBy: string): Promise<void> {
    try {
        // 1. Restore the type doc
        const ref = doc(db, COLLECTION_NAME, id);
        await updateDoc(ref, {
            isDeleted: false,
            restoredAt: Timestamp.now(),
            restoredBy,
            updatedAt: Timestamp.now(),
        });

        // 2. Cascade: re-activate this typeId in every group's assignedTypes array
        const groupsRef = collection(db, GROUPS_COLLECTION);
        const q = query(groupsRef, where('isDeleted', '==', false));
        const snapshot = await getDocs(q);

        await Promise.all(
            snapshot.docs.map(async (groupDoc) => {
                const entries: GroupTypeEntry[] = groupDoc.data().assignedTypes ?? [];
                const hasType = entries.some((e) => e.typeId === id);
                if (!hasType) return; // skip groups that don't have this type
                const updated = entries.map((e) =>
                    e.typeId === id ? { ...e, isActive: true } : e
                );
                await updateDoc(doc(db, GROUPS_COLLECTION, groupDoc.id), {
                    assignedTypes: updated,
                    updatedAt: Timestamp.now(),
                });
            })
        );
    } catch (error) {
        console.error('Error restoring feedback type:', error);
        throw error;
    }
}

/**
 * Permanently delete a feedback type.
 * Cascade: removes this typeId entry from every group's assignedTypes array.
 * Reads 1 query (all groups) + N writes (groups that contain this type) + 1 delete.
 */
export async function permanentlyDeleteFeedbackType(id: string): Promise<void> {
    try {
        // 1. Cascade: remove this typeId from every group's assignedTypes array
        const groupsRef = collection(db, GROUPS_COLLECTION);
        const q = query(groupsRef, where('isDeleted', '==', false));
        const snapshot = await getDocs(q);

        await Promise.all(
            snapshot.docs.map(async (groupDoc) => {
                const entries: GroupTypeEntry[] = groupDoc.data().assignedTypes ?? [];
                const hasType = entries.some((e) => e.typeId === id);
                if (!hasType) return; // skip groups that don't have this type
                // Filter out the deleted type and re-normalize order
                const updated = entries
                    .filter((e) => e.typeId !== id)
                    .map((e, index) => ({ ...e, order: index + 1 }));
                await updateDoc(doc(db, GROUPS_COLLECTION, groupDoc.id), {
                    assignedTypes: updated,
                    updatedAt: Timestamp.now(),
                });
            })
        );

        // 2. Hard delete the type doc itself
        await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
        console.error('Error permanently deleting feedback type:', error);
        throw error;
    }
}
