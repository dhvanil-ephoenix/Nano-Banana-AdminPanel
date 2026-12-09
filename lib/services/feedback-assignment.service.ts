import {
    doc,
    getDoc,
    updateDoc,
    Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
    AssignedFeedbackType,
    FeedbackType,
    GroupTypeEntry,
} from '@/lib/types/feedback-dynamic.types';

const GROUPS_COLLECTION = 'feedback_groups';
const TYPES_COLLECTION = 'feedback_types';

// Read

/**
 * Get all assigned types for a group, sorted by order asc.
 * Reads 1 group doc + N type docs (N = number of assigned types).
 * Returns enriched AssignedFeedbackType[] (full type data + order + isActive).
 */
export async function getAssignedTypesForGroup(
    groupId: string
): Promise<AssignedFeedbackType[]> {
    try {
        const groupRef = doc(db, GROUPS_COLLECTION, groupId);
        const groupSnap = await getDoc(groupRef);

        if (!groupSnap.exists()) return [];

        const groupData = groupSnap.data();
        const entries: GroupTypeEntry[] = groupData.assignedTypes ?? [];

        if (entries.length === 0) return [];

        // Fetch full type data for each entry in parallel
        const enriched = await Promise.all(
            entries.map(async (entry) => {
                const typeRef = doc(db, TYPES_COLLECTION, entry.typeId);
                const typeSnap = await getDoc(typeRef);
                if (!typeSnap.exists()) return null;
                const typeData = { id: typeSnap.id, ...typeSnap.data() } as FeedbackType;
                return {
                    ...typeData,
                    assignmentIsActive: entry.isActive,
                } as AssignedFeedbackType;
            })
        );

        return enriched.filter(Boolean) as AssignedFeedbackType[];
    } catch (error) {
        console.error('Error getting assigned types for group:', error);
        throw error;
    }
}

// Create

/**
 * Add a feedback type to a group's assignedTypes array.
 * Reads 1 group doc to check for duplicate, then 1 write to update.
 */
export async function addTypeToGroup(
    groupId: string,
    typeId: string
): Promise<void> {
    try {
        const groupRef = doc(db, GROUPS_COLLECTION, groupId);
        const groupSnap = await getDoc(groupRef);

        if (!groupSnap.exists()) {
            throw new Error('Group not found.');
        }

        const groupData = groupSnap.data();
        const currentEntries: GroupTypeEntry[] = groupData.assignedTypes ?? [];

        // Check for duplicate
        const alreadyAssigned = currentEntries.some((e) => e.typeId === typeId);
        if (alreadyAssigned) {
            throw new Error('This feedback type is already assigned to this group.');
        }

        // Append new entry at the end
        const newEntry: GroupTypeEntry = {
            typeId,
            isActive: true,
        };

        await updateDoc(groupRef, {
            assignedTypes: [...currentEntries, newEntry],
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error adding type to group:', error);
        throw error;
    }
}

// Update

/**
 * Toggle the isActive flag of a specific type within a group.
 * Reads 1 group doc, writes 1 group doc.
 */
export async function toggleTypeActiveInGroup(
    groupId: string,
    typeId: string,
    isActive: boolean
): Promise<void> {
    try {
        const groupRef = doc(db, GROUPS_COLLECTION, groupId);
        const groupSnap = await getDoc(groupRef);

        if (!groupSnap.exists()) {
            throw new Error('Group not found.');
        }

        const groupData = groupSnap.data();
        const currentEntries: GroupTypeEntry[] = groupData.assignedTypes ?? [];

        const updatedEntries = currentEntries.map((e) =>
            e.typeId === typeId ? { ...e, isActive } : e
        );

        await updateDoc(groupRef, {
            assignedTypes: updatedEntries,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error toggling type active in group:', error);
        throw error;
    }
}

/**
 * Reorder types within a group.
 * Pass the new ordered array of AssignedFeedbackType (after drag-and-drop).
 * Reads 1 group doc, writes 1 group doc.
 */
export async function reorderTypesInGroup(
    groupId: string,
    reorderedTypes: AssignedFeedbackType[]
): Promise<void> {
    try {
        const groupRef = doc(db, GROUPS_COLLECTION, groupId);
        const groupSnap = await getDoc(groupRef);

        if (!groupSnap.exists()) {
            throw new Error('Group not found.');
        }

        const groupData = groupSnap.data();
        const currentEntries: GroupTypeEntry[] = groupData.assignedTypes ?? [];

        // Build a map of typeId -> isActive from current entries to preserve toggle state
        const activeMap = new Map<string, boolean>(
            currentEntries.map((e) => [e.typeId, e.isActive])
        );

        // Rebuild array with new order, preserving isActive
        const updatedEntries: GroupTypeEntry[] = reorderedTypes.map((t) => ({
            typeId: t.id,
            isActive: activeMap.get(t.id) ?? t.assignmentIsActive,
        }));

        await updateDoc(groupRef, {
            assignedTypes: updatedEntries,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error reordering types in group:', error);
        throw error;
    }
}

// Delete

/**
 * Remove a feedback type from a group's assignedTypes array.
 * Reads 1 group doc, writes 1 group doc.
 * Orders are re-normalized after removal.
 */
export async function removeTypeFromGroup(
    groupId: string,
    typeId: string
): Promise<void> {
    try {
        const groupRef = doc(db, GROUPS_COLLECTION, groupId);
        const groupSnap = await getDoc(groupRef);

        if (!groupSnap.exists()) {
            throw new Error('Group not found.');
        }

        const groupData = groupSnap.data();
        const currentEntries: GroupTypeEntry[] = groupData.assignedTypes ?? [];

        // Filter out the removed type and re-normalize order values
        const updatedEntries = currentEntries
            .filter((e) => e.typeId !== typeId);

        await updateDoc(groupRef, {
            assignedTypes: updatedEntries,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error removing type from group:', error);
        throw error;
    }
}
