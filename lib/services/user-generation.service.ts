import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  QueryConstraint,
  startAfter,
  getCountFromServer,
  QueryDocumentSnapshot,
  DocumentData
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  UserGeneration,
  CreateUserGenerationInput,
  UpdateUserGenerationInput,
} from '@/lib/types/user-generation.types';

const COLLECTION_NAME = 'user_generations';

/**
 * Get all user generations
 */
export async function getAllUserGenerations(): Promise<UserGeneration[]> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const q = query(generationsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserGeneration[];
  } catch (error) {
    console.error('Error fetching user generations:', error);
    throw error;
  }
}

export interface UserGenerationsFilter {
  status?: string;
  userId?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Get paginated user generations with filters
 */
export async function getPaginatedUserGenerations(
  limitCount: number = 10,
  lastDoc?: QueryDocumentSnapshot<DocumentData>,
  filters?: UserGenerationsFilter
): Promise<{ generations: UserGeneration[]; lastDoc: QueryDocumentSnapshot<DocumentData> | null }> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    let constraints: QueryConstraint[] = [];
    
    if (filters?.status && filters.status !== 'all') {
      constraints.push(where('generationStatus', '==', filters.status));
    }
    if (filters?.userId && filters.userId !== 'all') {
      constraints.push(where('userId', '==', filters.userId));
    }
    
    // Sort
    const sortField = filters?.sortField || 'createdAt';
    const sortOrder = filters?.sortOrder || 'desc';
    constraints.push(orderBy(sortField, sortOrder));

    constraints.push(limit(limitCount));

    if (lastDoc) {
      constraints.push(startAfter(lastDoc));
    }

    const q = query(generationsRef, ...constraints);
    const snapshot = await getDocs(q);
    
    const generations = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserGeneration[];

    const newLastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

    return { generations, lastDoc: newLastDoc };
  } catch (error) {
    console.error('Error fetching paginated user generations:', error);
    throw error;
  }
}

/**
 * Get total user generations count with filters
 */
export async function getUserGenerationsTotalCount(filters?: UserGenerationsFilter): Promise<number> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    let constraints: QueryConstraint[] = [];
    
    if (filters?.status && filters.status !== 'all') {
      constraints.push(where('generationStatus', '==', filters.status));
    }
    if (filters?.userId && filters.userId !== 'all') {
      constraints.push(where('userId', '==', filters.userId));
    }

    const q = query(generationsRef, ...constraints);
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count;
  } catch (error) {
    console.error('Error fetching user generations count:', error);
    return 0;
  }
}

/**
 * Get global generation stats (Total, Success, Failed) using efficient getCountFromServer.
 * When excludeUserIds is a non-empty set (Test Mode off), falls back to fetching matching
 * docs and counting client-side so test-user records are excluded from the totals.
 */
export async function getGlobalGenerationStats(
  filters?: UserGenerationsFilter,
  excludeUserIds?: Set<string>
): Promise<{
  total: number;
  success: number;
  failed: number;
}> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    let baseConstraints: QueryConstraint[] = [];

    if (filters?.userId && filters.userId !== 'all') {
      baseConstraints.push(where('userId', '==', filters.userId));
    }

    if (excludeUserIds && excludeUserIds.size > 0) {
      // Aggregation queries can't exclude arbitrary IDs, so fetch and count in JS
      const statusConstraints = filters?.status && filters.status !== 'all'
        ? [where('generationStatus', '==', filters.status)]
        : [];
      const q = query(generationsRef, ...baseConstraints, ...statusConstraints);
      const snapshot = await getDocs(q);

      let totalCount = 0;
      let successCount = 0;
      let failedCount = 0;

      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (excludeUserIds.has(data.userId)) return;
        totalCount++;
        if (data.generationStatus === 'success') successCount++;
        if (data.generationStatus === 'failed') failedCount++;
      });

      return { total: totalCount, success: successCount, failed: failedCount };
    }

    // We calculate total differently depending on whether a specific status filter is active
    let totalCount = 0;
    let successCount = 0;
    let failedCount = 0;

    if (filters?.status && filters.status !== 'all') {
      // If a specific status is filtered, we only fetch the count for that status
      const q = query(generationsRef, ...baseConstraints, where('generationStatus', '==', filters.status));
      const count = (await getCountFromServer(q)).data().count;
      totalCount = count;
      if (filters.status === 'success') successCount = count;
      if (filters.status === 'failed') failedCount = count;
    } else {
      // Fetch all three counts concurrently for speed (costs 3 reads total)
      const [totalSnap, successSnap, failedSnap] = await Promise.all([
        getCountFromServer(query(generationsRef, ...baseConstraints)),
        getCountFromServer(query(generationsRef, ...baseConstraints, where('generationStatus', '==', 'success'))),
        getCountFromServer(query(generationsRef, ...baseConstraints, where('generationStatus', '==', 'failed')))
      ]);

      totalCount = totalSnap.data().count;
      successCount = successSnap.data().count;
      failedCount = failedSnap.data().count;
    }

    return {
      total: totalCount,
      success: successCount,
      failed: failedCount,
    };
  } catch (error) {
    console.error('Error fetching global stats:', error);
    return { total: 0, success: 0, failed: 0 };
  }
}

/**
 * Get user generations by user ID
 */
export async function getUserGenerationsByUserId(
  userId: string,
  limitCount?: number
): Promise<UserGeneration[]> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const constraints: QueryConstraint[] = [
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    ];
    
    if (limitCount) {
      constraints.push(limit(limitCount));
    }
    
    const q = query(generationsRef, ...constraints);
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserGeneration[];
  } catch (error) {
    console.error('Error fetching user generations by user ID:', error);
    throw error;
  }
}

/**
 * Get user generations by status
 */
export async function getUserGenerationsByStatus(
  status: 'pending' | 'success' | 'failed'
): Promise<UserGeneration[]> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const q = query(
      generationsRef,
      where('generationStatus', '==', status),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as UserGeneration[];
  } catch (error) {
    console.error('Error fetching user generations by status:', error);
    throw error;
  }
}

/**
 * Get a single user generation by ID
 */
export async function getUserGenerationById(
  id: string
): Promise<UserGeneration | null> {
  try {
    const generationRef = doc(db, COLLECTION_NAME, id);
    const snapshot = await getDoc(generationRef);
    
    if (!snapshot.exists()) {
      return null;
    }
    
    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as UserGeneration;
  } catch (error) {
    console.error('Error fetching user generation:', error);
    throw error;
  }
}

/**
 * Create a new user generation
 */
export async function createUserGeneration(
  data: CreateUserGenerationInput
): Promise<string> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(generationsRef, {
      ...data,
      createdAt: Timestamp.now(),
      metadata: data.metadata || {},
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating user generation:', error);
    throw error;
  }
}

/**
 * Update a user generation
 */
export async function updateUserGeneration(
  id: string,
  data: UpdateUserGenerationInput
): Promise<void> {
  try {
    const generationRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(generationRef, {
      ...data,
    });
  } catch (error) {
    console.error('Error updating user generation:', error);
    throw error;
  }
}

/**
 * Delete a user generation
 */
export async function deleteUserGeneration(id: string): Promise<void> {
  try {
    const generationRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(generationRef);
  } catch (error) {
    console.error('Error deleting user generation:', error);
    throw error;
  }
}

/**
 * Get generation count for a user in current period
 */
export async function getUserGenerationCount(
  userId: string,
  startDate: Timestamp
): Promise<number> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const q = query(
      generationsRef,
      where('userId', '==', userId),
      where('createdAt', '>=', startDate),
      where('generationStatus', '==', 'success')
    );
    const snapshot = await getDocs(q);
    
    return snapshot.size;
  } catch (error) {
    console.error('Error getting user generation count:', error);
    throw error;
  }
}

/**
 * Get generation statistics for a user
 */
export async function getUserGenerationStats(userId: string): Promise<{
  total: number;
  success: number;
  failed: number;
  pending: number;
}> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const q = query(generationsRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);
    
    const stats = {
      total: snapshot.size,
      success: 0,
      failed: 0,
      pending: 0,
    };
    
    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      if (data.generationStatus === 'success') stats.success++;
      else if (data.generationStatus === 'failed') stats.failed++;
      else if (data.generationStatus === 'pending') stats.pending++;
    });
    
    return stats;
  } catch (error) {
    console.error('Error getting user generation stats:', error);
    throw error;
  }
}
