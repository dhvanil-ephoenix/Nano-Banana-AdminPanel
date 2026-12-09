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
  writeBatch,
  startAfter,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  Prompt,
  CreatePromptInput,
  UpdatePromptInput,
} from '@/lib/types/prompt.types';
import { getAppSettings, updateAppSettings } from './app-settings.service';
import { deleteStoredImage } from '@/lib/utils/image-storage.client';

const COLLECTION_NAME = 'prompt'; // Firestore collection name

/**
 * Get recent prompts (last 5, not deleted) - for notifications
 */
export async function getRecentPrompts(
  limitCount: number = 5,
  lastCursor?: any,
  searchQuery?: string
): Promise<{ prompts: Prompt[]; lastDoc: any }> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const constraints: any[] = [
      where('isDeleted', '==', false)
    ];

    if (searchQuery && searchQuery.trim() !== '') {
      // Auto-capitalize first letter since Firebase prefix search is case-sensitive and most titles are Capitalized
      const trimmedQuery = searchQuery.trim();
      const queryText = trimmedQuery.charAt(0).toUpperCase() + trimmedQuery.slice(1);
      
      constraints.push(where('title', '>=', queryText));
      constraints.push(where('title', '<=', queryText + '\uf8ff'));
      constraints.push(orderBy('title', 'asc'));
    } else {
      constraints.push(orderBy('createdAt', 'desc'));
    }

    if (lastCursor) {
      constraints.push(startAfter(lastCursor));
    }

    constraints.push(limit(limitCount));

    const q = query(promptsRef, ...constraints);
    
    const querySnapshot = await getDocs(q);
    
    const prompts: Prompt[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Prompt));
    
    const lastDoc = querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1] : null;

    return { prompts, lastDoc };
  } catch (error) {
    console.error('Error getting recent prompts:', error);
    throw error;
  }
}

/**
 * Get all prompts (excluding deleted by default)
 */
export async function getAllPrompts(includeDeleted: boolean = false): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const constraints = [];
    
    if (!includeDeleted) {
      constraints.push(where('isDeleted', '==', false));
    }
    
    constraints.push(orderBy('createdAt', 'desc'));
    
    const q = query(promptsRef, ...constraints);
    const querySnapshot = await getDocs(q);
    
    const prompts: Prompt[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Prompt));
    
    return prompts;
  } catch (error) {
    console.error('Error getting prompts:', error);
    throw error;
  }
}

/**
 * Get deleted prompts (trash)
 */
export async function getDeletedPrompts(): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const q = query(
      promptsRef,
      where('isDeleted', '==', true),
      orderBy('deletedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const prompts: Prompt[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Prompt));
    
    return prompts;
  } catch (error) {
    console.error('Error getting deleted prompts:', error);
    throw error;
  }
}

/**
 * Get a single prompt by ID
 */
export async function getPromptById(promptId: string): Promise<Prompt | null> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    const promptSnap = await getDoc(promptRef);
    
    if (promptSnap.exists()) {
      return {
        id: promptSnap.id,
        ...promptSnap.data(),
      } as Prompt;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting prompt:', error);
    throw error;
  }
}

/**
 * Get prompts by category (excluding deleted)
 */
export async function getPromptsByCategory(categoryId: string): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const q = query(
      promptsRef,
      where('categoryId', '==', categoryId),
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const prompts: Prompt[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Prompt));
    
    return prompts;
  } catch (error) {
    console.error('Error getting prompts by category:', error);
    throw error;
  }
}

/**
 * Count prompts by category (excluding deleted)
 */
export async function countPromptsByCategory(categoryId: string): Promise<number> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const q = query(
      promptsRef,
      where('categoryId', '==', categoryId),
      where('isDeleted', '==', false)
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.size;
  } catch (error) {
    console.error('Error counting prompts by category:', error);
    return 0;
  }
}

/**
 * Get all prompts for a category and its subcategories (excluding deleted)
 * Used when deleting a category to move all related prompts to trash
 */
export async function getPromptsByCategoryAndSubcategories(
  categoryId: string,
  subcategoryIds: string[]
): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    
    // Get prompts with this categoryId
    const categoryQuery = query(
      promptsRef,
      where('categoryId', '==', categoryId),
      where('isDeleted', '==', false)
    );
    const categorySnapshot = await getDocs(categoryQuery);
    
    const prompts: Prompt[] = categorySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Prompt));
    
    // Get prompts with subcategoryIds (if any)
    if (subcategoryIds.length > 0) {
      // Firestore 'in' query supports up to 10 values
      // Split into chunks if needed
      const chunks = [];
      for (let i = 0; i < subcategoryIds.length; i += 10) {
        chunks.push(subcategoryIds.slice(i, i + 10));
      }
      
      for (const chunk of chunks) {
        const subQuery = query(
          promptsRef,
          where('subCategoryId', 'in', chunk),
          where('isDeleted', '==', false)
        );
        const subSnapshot = await getDocs(subQuery);
        
        subSnapshot.docs.forEach((doc) => {
          // Avoid duplicates (prompt might have both categoryId and subCategoryId)
          if (!prompts.find(p => p.id === doc.id)) {
            prompts.push({
              id: doc.id,
              ...doc.data(),
            } as Prompt);
          }
        });
      }
    }
    
    return prompts;
  } catch (error) {
    console.error('Error getting prompts by category and subcategories:', error);
    throw error;
  }
}

/**
 * Get trending prompts (excluding deleted)
 */
export async function getTrendingPrompts(): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const q = query(
      promptsRef,
      where('isTrending', '==', true),
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const prompts: Prompt[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Prompt));
    
    return prompts;
  } catch (error) {
    console.error('Error getting trending prompts:', error);
    throw error;
  }
}

/**
 * Create a new prompt
 */
export async function createPrompt(promptData: CreatePromptInput): Promise<string> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    
    // Find highest existing order efficiently (1 read instead of N)
    let nextOrder = 1;
    const maxOrderQuery = query(
      promptsRef,
      orderBy('order.default', 'desc'),
      limit(1)
    );
    
    const maxOrderSnap = await getDocs(maxOrderQuery);
    if (!maxOrderSnap.empty) {
      const highestDoc = maxOrderSnap.docs[0].data() as Prompt;
      if (highestDoc.order && typeof highestDoc.order.default === 'number') {
        // Fallback check against timestamp values just in case
        if (highestDoc.order.default < 100000000000) {
          nextOrder = highestDoc.order.default + 1;
        }
      }
    }

    const newPrompt = {
      title: promptData.title,
      categoryId: promptData.categoryId,
      subCategoryId: promptData.subCategoryId,
      prompt: promptData.prompt,
      url: promptData.url || '',
      image: promptData.image || null,
      imageRequirement: promptData.imageRequirement ?? 0, // Default to 0 (optional)
      tags: promptData.tags || [],
      isTrending: promptData.isTrending || false,
      likesCount: promptData.likesCount || 0,
      savesCount: promptData.savesCount || 0,
      searchCount: promptData.searchCount || 0,
      preferredModel: promptData.preferredModel || null,
      customFields: promptData.customFields || [],
      useMetadata: promptData.useMetadata ?? false,
      metadata: promptData.metadata || null,
      order: {
        default: nextOrder,
        current: nextOrder,
      },
      shuffleLock: promptData.shuffleLock ?? false,
      createdAt: Timestamp.now(),
      createdBy: promptData.createdBy,
      isDeleted: false, // New prompts are not deleted
    };
    
    const docRef = await addDoc(promptsRef, newPrompt);
    return docRef.id;
  } catch (error) {
    console.error('Error creating prompt:', error);
    throw error;
  }
}

/**
 * Update an existing prompt
 */
export async function updatePrompt(
  promptId: string,
  promptData: UpdatePromptInput
): Promise<void> {
  try {
    const updateData: Record<string, any> = {};
    
    if (promptData.title !== undefined) updateData.title = promptData.title;
    if (promptData.categoryId !== undefined) updateData.categoryId = promptData.categoryId;
    if (promptData.subCategoryId !== undefined) updateData.subCategoryId = promptData.subCategoryId;
    if (promptData.prompt !== undefined) updateData.prompt = promptData.prompt;
    if (promptData.url !== undefined) updateData.url = promptData.url;
    if (promptData.image !== undefined) updateData.image = promptData.image;
    if (promptData.imageRequirement !== undefined) updateData.imageRequirement = promptData.imageRequirement;
    if (promptData.tags !== undefined) updateData.tags = promptData.tags;
    if (promptData.isTrending !== undefined) updateData.isTrending = promptData.isTrending;
    if (promptData.likesCount !== undefined) updateData.likesCount = promptData.likesCount;
    if (promptData.savesCount !== undefined) updateData.savesCount = promptData.savesCount;
    if (promptData.searchCount !== undefined) updateData.searchCount = promptData.searchCount;
    if (promptData.preferredModel !== undefined) updateData.preferredModel = promptData.preferredModel;
    if (promptData.shuffleLock !== undefined) updateData.shuffleLock = promptData.shuffleLock;
    if (promptData.customFields !== undefined) updateData.customFields = promptData.customFields;
    if (promptData.useMetadata !== undefined) updateData.useMetadata = promptData.useMetadata;
    if (promptData.metadata !== undefined) updateData.metadata = promptData.metadata;
    
    // Add updatedBy and updatedAt fields
    if (promptData.updatedBy !== undefined) {
      updateData.updatedBy = promptData.updatedBy;
      updateData.updatedAt = Timestamp.now();
    }
    
    // Call API endpoint to update prompt and cleanup old S3 image
    const response = await fetch(`/api/prompts/${promptId}/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Failed to update prompt');
    }
  } catch (error) {
    console.error('Error updating prompt:', error);
    throw error;
  }
}

/**
 * Soft delete a prompt
 */
/**
 * Remove a prompt from app_settings banners
 * Called when a prompt is deleted
 */
async function removePromptFromBanners(promptId: string): Promise<void> {
  try {
    // Get current app settings
    const settings = await getAppSettings();
    
    if (!settings || !settings.banners || settings.banners.length === 0) {
      return; // No banners to clean
    }
    
    // Filter out the deleted prompt
    const removedBanners = settings.banners.filter(
      (banner) => banner.promptId === promptId
    );
    const updatedBanners = settings.banners.filter(
      (banner) => banner.promptId !== promptId
    );
    
    // If any banners were removed, update app settings
    if (updatedBanners.length !== settings.banners.length) {
      // Reorder remaining banners
      const reorderedBanners = updatedBanners.map((banner, idx) => ({
        ...banner,
        order: idx,
      }));
      
      await updateAppSettings({ banners: reorderedBanners });

      await Promise.allSettled(
        removedBanners.map((banner) => deleteStoredImage(banner.image))
      );
    }
  } catch (error) {
    console.error('Error removing prompt from banners:', error);
    // Don't throw - deletion should succeed even if banner cleanup fails
  }
}

export async function softDeletePrompt(
  promptId: string,
  deletedBy: string
): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    
    const updateData: Record<string, any> = {
      isDeleted: true,
      deletedAt: Timestamp.now(),
    };
    
    // Only add deletedBy if it's provided and not empty
    if (deletedBy && typeof deletedBy === 'string' && deletedBy.trim() !== '') {
      updateData.deletedBy = deletedBy;
    }
    
    await updateDoc(promptRef, updateData);
    
    // Remove this prompt from app_settings banners
    await removePromptFromBanners(promptId);
  } catch (error) {
    console.error('Error soft deleting prompt:', error);
    throw error;
  }
}

/**
 * Restore a deleted prompt
 */
export async function restorePrompt(promptId: string): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    await updateDoc(promptRef, {
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
    });
  } catch (error) {
    console.error('Error restoring prompt:', error);
    throw error;
  }
}

/**
 * Permanently delete a prompt (hard delete)
 */
export async function permanentlyDeletePrompt(promptId: string): Promise<void> {
  try {
    // Remove this prompt from app_settings banners first
    await removePromptFromBanners(promptId);
    
    // Call API endpoint to delete prompt and S3 image
    const response = await fetch(`/api/prompts/${promptId}/permanent`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Failed to delete prompt');
    }
    
    // Note: Subcollections (likes, saves) are NOT automatically deleted
  } catch (error) {
    console.error('Error permanently deleting prompt:', error);
    throw error;
  }
}

/**
 * Manually set a prompt's display order (order.current).
 * Used to pin a shuffle-locked prompt to a specific position; order.default
 * (its original chronological slot) is left untouched.
 */
export async function updatePromptOrder(
  promptId: string,
  newOrder: number
): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    await updateDoc(promptRef, {
      'order.current': newOrder,
    });
  } catch (error) {
    console.error('Error updating prompt order:', error);
    throw error;
  }
}

/**
 * Toggle trending status
 */
export async function toggleTrending(
  promptId: string,
  isTrending: boolean,
  updatedBy: string
): Promise<void> {
  try {
    const promptRef = doc(db, COLLECTION_NAME, promptId);
    await updateDoc(promptRef, {
      isTrending,
      updatedBy,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error toggling trending:', error);
    throw error;
  }
}

/**
 * Get users who liked a prompt
 */
export async function getPromptLikedByUsers(promptId: string): Promise<Array<{ userId: string; likedAt: Timestamp }>> {
  try {
    const likesRef = collection(db, COLLECTION_NAME, promptId, 'likes');
    const likesSnapshot = await getDocs(likesRef);
    
    const likes = likesSnapshot.docs.map((likeDoc) => ({
      userId: likeDoc.id,
      likedAt: likeDoc.data().createdAt as Timestamp,
    }));
    
    return likes;
  } catch (error) {
    console.error('Error fetching likes:', error);
    throw error;
  }
}

/**
 * Get users who saved a prompt
 */
export async function getPromptSavedByUsers(promptId: string): Promise<Array<{ userId: string; savedAt: Timestamp }>> {
  try {
    const savesRef = collection(db, COLLECTION_NAME, promptId, 'saves');
    const savesSnapshot = await getDocs(savesRef);
    
    const saves = savesSnapshot.docs.map((saveDoc) => ({
      userId: saveDoc.id,
      savedAt: saveDoc.data().createdAt as Timestamp,
    }));
    
    return saves;
  } catch (error) {
    console.error('Error fetching saves:', error);
    throw error;
  }
}

/**
 * Get users who liked a prompt with full user details
 */
export async function getPromptLikedByUsersWithDetails(promptId: string): Promise<Array<{ userId: string; likedAt: Timestamp }>> {
  try {
    const likesRef = collection(db, COLLECTION_NAME, promptId, 'likes');
    const likesSnapshot = await getDocs(likesRef);
    
    const likes = likesSnapshot.docs.map((likeDoc) => ({
      userId: likeDoc.id,
      likedAt: likeDoc.data().createdAt as Timestamp,
    }));
    
    return likes;
  } catch (error) {
    console.error('Error fetching likes with details:', error);
    throw error;
  }
}

/**
 * Get users who saved a prompt with full user details
 */
export async function getPromptSavedByUsersWithDetails(promptId: string): Promise<Array<{ userId: string; savedAt: Timestamp }>> {
  try {
    const savesRef = collection(db, COLLECTION_NAME, promptId, 'saves');
    const savesSnapshot = await getDocs(savesRef);
    
    const saves = savesSnapshot.docs.map((saveDoc) => ({
      userId: saveDoc.id,
      savedAt: saveDoc.data().createdAt as Timestamp,
    }));
    
    return saves;
  } catch (error) {
    console.error('Error fetching saves with details:', error);
    throw error;
  }
}

/**
 * Toggle the shuffle lock status of a prompt
 */
export async function togglePromptShuffleLock(promptId: string, currentStatus: boolean): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, promptId);
    await updateDoc(docRef, {
      shuffleLock: !currentStatus,
    });
  } catch (error) {
    console.error('Error toggling prompt shuffle lock:', error);
    throw error;
  }
}

/**
 * Reshuffle prompts: Re-indexes all active prompts to 1..N and assigns a random permutation to `order.current`
 * Locked prompts retain their `order.current` value.
 */
export async function reshufflePrompts(): Promise<void> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const q = query(
      promptsRef,
      where('isDeleted', '==', false)
    );
    const querySnapshot = await getDocs(q);
    
    let docs = querySnapshot.docs;
    if (docs.length === 0) return;

    // Sort by createdAt so we have a stable chronological sequence for the 1 to N mapping
    docs.sort((a, b) => {
      const tA = (a.data() as Prompt).createdAt?.toMillis() || 0;
      const tB = (b.data() as Prompt).createdAt?.toMillis() || 0;
      return tA - tB;
    });

    const n = docs.length;
    const defaults = Array.from({ length: n }, (_, i) => i + 1);

    // Identify which slots are locked vs available
    const lockedSlots = new Set<number>();
    docs.forEach(docSnap => {
      const data = docSnap.data() as Prompt;
      if (data.shuffleLock) {
        lockedSlots.add(data.order?.current ?? data.order?.default ?? 1);
      }
    });

    // Create an array of available slots for unlocked prompts
    const availableSlots: number[] = [];
    for (let i = 1; i <= n; i++) {
      if (!lockedSlots.has(i)) {
        availableSlots.push(i);
      }
    }

    // Shuffle the available slots
    for (let i = availableSlots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableSlots[i], availableSlots[j]] = [availableSlots[j], availableSlots[i]];
    }

    // Prepare batch chunks
    const batches: any[] = [];
    let currentBatch = writeBatch(db);
    let opCount = 0;

    docs.forEach((docSnap, index) => {
      const docRef = doc(db, COLLECTION_NAME, docSnap.id);
      const data = docSnap.data() as Prompt;
      
      let nextCurrent: number;
      if (data.shuffleLock) {
        // Keep its current order
        nextCurrent = data.order?.current ?? data.order?.default ?? defaults[index];
      } else {
        // Assign a randomly shuffled available slot
        nextCurrent = availableSlots.pop() ?? defaults[index];
      }

      currentBatch.update(docRef, {
        order: {
          default: defaults[index],
          current: nextCurrent,
        }
      });

      opCount++;
      if (opCount === 500) {
        batches.push(currentBatch.commit());
        currentBatch = writeBatch(db);
        opCount = 0;
      }
    });

    if (opCount > 0) {
      batches.push(currentBatch.commit());
    }

    await Promise.all(batches);
  } catch (error) {
    console.error('Error reshuffling prompts:', error);
    throw error;
  }
}

/**
 * Revert Reshuffle: Re-indexes all active prompts to 1..N and sets current = default
 */
export async function revertReshufflePrompts(): Promise<void> {
  try {
    const promptsRef = collection(db, COLLECTION_NAME);
    const q = query(
      promptsRef,
      where('isDeleted', '==', false)
    );
    const querySnapshot = await getDocs(q);
    
    let docs = querySnapshot.docs;
    if (docs.length === 0) return;

    // Sort by createdAt so we have a stable chronological sequence for the 1 to N mapping
    docs.sort((a, b) => {
      const tA = (a.data() as Prompt).createdAt?.toMillis() || 0;
      const tB = (b.data() as Prompt).createdAt?.toMillis() || 0;
      return tA - tB;
    });

    const batches: any[] = [];
    let currentBatch = writeBatch(db);
    let opCount = 0;

    docs.forEach((docSnap, index) => {
      const docRef = doc(db, COLLECTION_NAME, docSnap.id);
      const data = docSnap.data() as Prompt;
      
      const sequenceValue = index + 1; // 1 to N
      
      // If locked, it keeps its current position; otherwise it reverts to default
      const nextCurrent = data.shuffleLock 
        ? (data.order?.current ?? sequenceValue) 
        : sequenceValue;

      currentBatch.update(docRef, {
        order: {
          default: sequenceValue,
          current: nextCurrent,
        }
      });

      opCount++;
      if (opCount === 500) {
        batches.push(currentBatch.commit());
        currentBatch = writeBatch(db);
        opCount = 0;
      }
    });

    if (opCount > 0) {
      batches.push(currentBatch.commit());
    }

    await Promise.all(batches);
  } catch (error) {
    console.error('Error reverting reshuffle:', error);
    throw error;
  }
}
