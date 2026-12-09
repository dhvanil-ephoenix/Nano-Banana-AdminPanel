import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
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
  TryPromptGeneration,
  CreateTryPromptGenerationInput,
} from '@/lib/types/try-prompt-generation.types';

const COLLECTION_NAME = 'try_prompt_generations';

export interface TryPromptGenerationsFilter {
  status?: string;
  provider?: string;
  sourceType?: string;
  testedBy?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Firestore's addDoc/setDoc throws on any field literally set to `undefined`
 * (as opposed to simply omitted). Optional fields on CreateTryPromptGenerationInput
 * (promptId, inputImages, outputImageUrl, processingTime, errorMessage, ...) are
 * routinely undefined depending on the result — strip them before every write.
 */
function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

/**
 * Create a new try-prompt generation record
 */
export async function createTryPromptGeneration(
  data: CreateTryPromptGenerationInput
): Promise<string> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(generationsRef, {
      ...stripUndefined(data),
      createdAt: Timestamp.now(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating try prompt generation:', error);
    throw error;
  }
}

/**
 * Create try-prompt generation records for every model tested in one batch.
 * Uses Promise.allSettled so a single failed write doesn't drop the others.
 */
export async function createTryPromptGenerationsBatch(
  items: CreateTryPromptGenerationInput[]
): Promise<void> {
  const results = await Promise.allSettled(
    items.map((item) => createTryPromptGeneration(item))
  );

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(
        `Error creating try prompt generation for model ${items[index].provider}-${items[index].model}:`,
        result.reason
      );
    }
  });
}

/**
 * Get paginated try-prompt generations with filters
 */
export async function getPaginatedTryPromptGenerations(
  limitCount: number = 10,
  lastDoc?: QueryDocumentSnapshot<DocumentData>,
  filters?: TryPromptGenerationsFilter
): Promise<{ generations: TryPromptGeneration[]; lastDoc: QueryDocumentSnapshot<DocumentData> | null }> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    let constraints: QueryConstraint[] = [];

    if (filters?.status && filters.status !== 'all') {
      constraints.push(where('status', '==', filters.status));
    }
    if (filters?.provider && filters.provider !== 'all') {
      constraints.push(where('provider', '==', filters.provider));
    }
    if (filters?.sourceType && filters.sourceType !== 'all') {
      constraints.push(where('sourceType', '==', filters.sourceType));
    }
    if (filters?.testedBy && filters.testedBy !== 'all') {
      constraints.push(where('testedBy', '==', filters.testedBy));
    }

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
    })) as TryPromptGeneration[];

    const newLastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

    return { generations, lastDoc: newLastDoc };
  } catch (error) {
    console.error('Error fetching paginated try prompt generations:', error);
    throw error;
  }
}

/**
 * Get total try-prompt generations count with filters
 */
export async function getTryPromptGenerationsTotalCount(
  filters?: TryPromptGenerationsFilter
): Promise<number> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    let constraints: QueryConstraint[] = [];

    if (filters?.status && filters.status !== 'all') {
      constraints.push(where('status', '==', filters.status));
    }
    if (filters?.provider && filters.provider !== 'all') {
      constraints.push(where('provider', '==', filters.provider));
    }
    if (filters?.sourceType && filters.sourceType !== 'all') {
      constraints.push(where('sourceType', '==', filters.sourceType));
    }
    if (filters?.testedBy && filters.testedBy !== 'all') {
      constraints.push(where('testedBy', '==', filters.testedBy));
    }

    const q = query(generationsRef, ...constraints);
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count;
  } catch (error) {
    console.error('Error fetching try prompt generations count:', error);
    return 0;
  }
}

/**
 * Get global try-prompt generation stats (Total, Success, Failed)
 */
export async function getTryPromptGenerationStats(filters?: TryPromptGenerationsFilter): Promise<{
  total: number;
  success: number;
  failed: number;
}> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    let baseConstraints: QueryConstraint[] = [];

    if (filters?.provider && filters.provider !== 'all') {
      baseConstraints.push(where('provider', '==', filters.provider));
    }
    if (filters?.sourceType && filters.sourceType !== 'all') {
      baseConstraints.push(where('sourceType', '==', filters.sourceType));
    }
    if (filters?.testedBy && filters.testedBy !== 'all') {
      baseConstraints.push(where('testedBy', '==', filters.testedBy));
    }

    let totalCount = 0;
    let successCount = 0;
    let failedCount = 0;

    if (filters?.status && filters.status !== 'all') {
      const q = query(generationsRef, ...baseConstraints, where('status', '==', filters.status));
      const count = (await getCountFromServer(q)).data().count;
      totalCount = count;
      if (filters.status === 'success') successCount = count;
      if (filters.status === 'error') failedCount = count;
    } else {
      const [totalSnap, successSnap, failedSnap] = await Promise.all([
        getCountFromServer(query(generationsRef, ...baseConstraints)),
        getCountFromServer(query(generationsRef, ...baseConstraints, where('status', '==', 'success'))),
        getCountFromServer(query(generationsRef, ...baseConstraints, where('status', '==', 'error'))),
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
    console.error('Error fetching try prompt generation stats:', error);
    return { total: 0, success: 0, failed: 0 };
  }
}

/**
 * Get a single try-prompt generation by ID
 */
export async function getTryPromptGenerationById(id: string): Promise<TryPromptGeneration | null> {
  try {
    const generationRef = doc(db, COLLECTION_NAME, id);
    const snapshot = await getDoc(generationRef);

    if (!snapshot.exists()) {
      return null;
    }

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as TryPromptGeneration;
  } catch (error) {
    console.error('Error fetching try prompt generation:', error);
    throw error;
  }
}

/**
 * Get all try-prompt generations from the same test run (batch)
 */
export async function getTryPromptGenerationsByBatchId(batchId: string): Promise<TryPromptGeneration[]> {
  try {
    const generationsRef = collection(db, COLLECTION_NAME);
    const q = query(generationsRef, where('batchId', '==', batchId));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as TryPromptGeneration[];
  } catch (error) {
    console.error('Error fetching try prompt generations by batch ID:', error);
    throw error;
  }
}

/**
 * Delete a try-prompt generation
 */
export async function deleteTryPromptGeneration(id: string): Promise<void> {
  try {
    const generationRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(generationRef);
  } catch (error) {
    console.error('Error deleting try prompt generation:', error);
    throw error;
  }
}
