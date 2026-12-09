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
  limit,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  FeaturedPrompt,
  CreateFeaturedPromptInput,
  UpdateFeaturedPromptInput,
} from '@/lib/types/featured-prompt.types';

const COLLECTION_NAME = 'featured_prompt';

/**
 * Get recent featured prompts (last N, not deleted)
 */
export async function getRecentFeaturedPrompts(limitCount: number = 5): Promise<FeaturedPrompt[]> {
  try {
    const ref = collection(db, COLLECTION_NAME);
    const q = query(
      ref,
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeaturedPrompt));
  } catch (error) {
    console.error('Error getting recent featured prompts:', error);
    throw error;
  }
}

/**
 * Get all featured prompts (excluding deleted by default)
 */
export async function getAllFeaturedPrompts(includeDeleted: boolean = false): Promise<FeaturedPrompt[]> {
  try {
    const ref = collection(db, COLLECTION_NAME);
    const constraints: any[] = [];

    if (!includeDeleted) {
      constraints.push(where('isDeleted', '==', false));
    }
    constraints.push(orderBy('order', 'asc'));

    const q = query(ref, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeaturedPrompt));
  } catch (error) {
    console.error('Error getting featured prompts:', error);
    throw error;
  }
}

/**
 * Get deleted featured prompts (trash)
 */
export async function getDeletedFeaturedPrompts(): Promise<FeaturedPrompt[]> {
  try {
    const ref = collection(db, COLLECTION_NAME);
    const q = query(
      ref,
      where('isDeleted', '==', true),
      orderBy('deletedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FeaturedPrompt));
  } catch (error) {
    console.error('Error getting deleted featured prompts:', error);
    throw error;
  }
}

/**
 * Get a single featured prompt by ID
 */
export async function getFeaturedPromptById(promptId: string): Promise<FeaturedPrompt | null> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    const promptSnap = await getDoc(promptRef);

    if (promptSnap.exists()) {
      return { id: promptSnap.id, ...promptSnap.data() } as FeaturedPrompt;
    }

    return null;
  } catch (error) {
    console.error('Error getting featured prompt:', error);
    throw error;
  }
}

/**
 * Create a new featured prompt
 */
export async function createFeaturedPrompt(promptData: CreateFeaturedPromptInput): Promise<string> {
  try {
    const ref = collection(db, COLLECTION_NAME);

    const newPrompt = {
      title: promptData.title,
      prompt: promptData.prompt,
      url: promptData.url || '',
      image: promptData.image || null,
      enableComparison: promptData.enableComparison || false,
      image2: promptData.image2 || null,
      order: promptData.order ?? 0,
      imageRequirement: promptData.imageRequirement ?? 0,
      tags: promptData.tags || [],
      isActive: promptData.isActive ?? true,
      likesCount: promptData.likesCount || 0,
      savesCount: promptData.savesCount || 0,
      searchCount: promptData.searchCount || 0,
      preferredModel: promptData.preferredModel || null,
      customFields: promptData.customFields || [],
      useMetadata: promptData.useMetadata ?? false,
      metadata: promptData.metadata || null,
      isCategory: promptData.isCategory || false,
      categoryId: promptData.categoryId || null,
      createdAt: Timestamp.now(),
      createdBy: promptData.createdBy,
      isDeleted: false,
    };

    const docRef = await addDoc(ref, newPrompt);
    return docRef.id;
  } catch (error) {
    console.error('Error creating featured prompt:', error);
    throw error;
  }
}

/**
 * Update an existing featured prompt (delegates to API route for S3 cleanup)
 */
export async function updateFeaturedPrompt(
  promptId: string,
  promptData: UpdateFeaturedPromptInput
): Promise<void> {
  try {
    const updateData: Record<string, any> = {};

    if (promptData.title !== undefined) updateData.title = promptData.title;
    if (promptData.prompt !== undefined) updateData.prompt = promptData.prompt;
    if (promptData.url !== undefined) updateData.url = promptData.url;
    if (promptData.image !== undefined) updateData.image = promptData.image;
    if (promptData.enableComparison !== undefined) updateData.enableComparison = promptData.enableComparison;
    if (promptData.image2 !== undefined) updateData.image2 = promptData.image2;
    if (promptData.order !== undefined) updateData.order = promptData.order;
    if (promptData.imageRequirement !== undefined) updateData.imageRequirement = promptData.imageRequirement;
    if (promptData.tags !== undefined) updateData.tags = promptData.tags;
    if (promptData.isActive !== undefined) updateData.isActive = promptData.isActive;
    if (promptData.likesCount !== undefined) updateData.likesCount = promptData.likesCount;
    if (promptData.savesCount !== undefined) updateData.savesCount = promptData.savesCount;
    if (promptData.searchCount !== undefined) updateData.searchCount = promptData.searchCount;
    if (promptData.preferredModel !== undefined) updateData.preferredModel = promptData.preferredModel;
    if (promptData.customFields !== undefined) updateData.customFields = promptData.customFields;
    if (promptData.useMetadata !== undefined) updateData.useMetadata = promptData.useMetadata;
    if (promptData.metadata !== undefined) updateData.metadata = promptData.metadata;
    if (promptData.isCategory !== undefined) updateData.isCategory = promptData.isCategory;
    if (promptData.categoryId !== undefined) updateData.categoryId = promptData.categoryId;

    if (promptData.updatedBy !== undefined) {
      updateData.updatedBy = promptData.updatedBy;
      updateData.updatedAt = Timestamp.now();
    }

    const response = await fetch(`/api/featured-prompts/${promptId}/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Failed to update featured prompt');
    }
  } catch (error) {
    console.error('Error updating featured prompt:', error);
    throw error;
  }
}

/**
 * Soft delete a featured prompt
 */
export async function softDeleteFeaturedPrompt(
  promptId: string,
  deletedBy: string
): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);

    const updateData: Record<string, any> = {
      isDeleted: true,
      deletedAt: Timestamp.now(),
    };

    if (deletedBy && typeof deletedBy === 'string' && deletedBy.trim() !== '') {
      updateData.deletedBy = deletedBy;
    }

    await updateDoc(promptRef, updateData);
  } catch (error) {
    console.error('Error soft deleting featured prompt:', error);
    throw error;
  }
}

/**
 * Restore a deleted featured prompt
 */
export async function restoreFeaturedPrompt(promptId: string): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    await updateDoc(promptRef, {
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
    });
  } catch (error) {
    console.error('Error restoring featured prompt:', error);
    throw error;
  }
}

/**
 * Permanently delete a featured prompt (hard delete, handles S3 cleanup via API)
 */
export async function permanentlyDeleteFeaturedPrompt(promptId: string): Promise<void> {
  try {
    const response = await fetch(`/api/featured-prompts/${promptId}/permanent`, {
      method: 'DELETE',
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Failed to delete featured prompt');
    }
  } catch (error) {
    console.error('Error permanently deleting featured prompt:', error);
    throw error;
  }
}

/**
 * Toggle active status
 */
export async function toggleFeaturedActive(
  promptId: string,
  isActive: boolean,
  updatedBy: string
): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    await updateDoc(promptRef, {
      isActive,
      updatedBy,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error toggling featured active status:', error);
    throw error;
  }
}



/**
 * Get users who liked a featured prompt
 */
export async function getFeaturedPromptLikedByUsers(
  promptId: string
): Promise<Array<{ userId: string; likedAt: Timestamp }>> {
  try {
    const likesRef = collection(db, COLLECTION_NAME, promptId, 'likes');
    const snapshot = await getDocs(likesRef);
    return snapshot.docs.map((likeDoc) => ({
      userId: likeDoc.id,
      likedAt: likeDoc.data().createdAt as Timestamp,
    }));
  } catch (error) {
    console.error('Error fetching featured prompt likes:', error);
    throw error;
  }
}

/**
 * Get users who saved a featured prompt
 */
export async function getFeaturedPromptSavedByUsers(
  promptId: string
): Promise<Array<{ userId: string; savedAt: Timestamp }>> {
  try {
    const savesRef = collection(db, COLLECTION_NAME, promptId, 'saves');
    const snapshot = await getDocs(savesRef);
    return snapshot.docs.map((saveDoc) => ({
      userId: saveDoc.id,
      savedAt: saveDoc.data().createdAt as Timestamp,
    }));
  } catch (error) {
    console.error('Error fetching featured prompt saves:', error);
    throw error;
  }
}
