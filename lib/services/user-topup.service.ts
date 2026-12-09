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
  UserTopup,
  CreateUserTopupInput,
  UpdateUserTopupInput,
} from '@/lib/types/user-topup.types';

const COLLECTION_NAME = 'user_topups';

/**
 * Get all user topups
 */
export async function getAllUserTopups(): Promise<UserTopup[]> {
  try {
    const topupsRef = collection(db, COLLECTION_NAME);
    const q = query(topupsRef, orderBy('purchaseDate', 'desc'));
    const querySnapshot = await getDocs(q);

    const topups: UserTopup[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as UserTopup));

    return topups;
  } catch (error) {
    console.error('Error getting user topups:', error);
    throw error;
  }
}

/**
 * Get active topups only
 */
export async function getActiveTopups(): Promise<UserTopup[]> {
  try {
    const topupsRef = collection(db, COLLECTION_NAME);
    const q = query(
      topupsRef,
      where('isActive', '==', true),
      orderBy('purchaseDate', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const topups: UserTopup[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as UserTopup));

    return topups;
  } catch (error) {
    console.error('Error getting active topups:', error);
    throw error;
  }
}

/**
 * Get topups by user ID
 */
export async function getTopupsByUserId(userId: string): Promise<UserTopup[]> {
  try {
    const topupsRef = collection(db, COLLECTION_NAME);
    const q = query(
      topupsRef,
      where('userId', '==', userId),
      orderBy('purchaseDate', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const topups: UserTopup[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as UserTopup));

    return topups;
  } catch (error) {
    console.error('Error getting topups by user:', error);
    throw error;
  }
}

/**
 * Get topups by plan ID
 */
export async function getTopupsByPlanId(planId: string): Promise<UserTopup[]> {
  try {
    const topupsRef = collection(db, COLLECTION_NAME);
    const q = query(
      topupsRef,
      where('planId', '==', planId),
      orderBy('purchaseDate', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const topups: UserTopup[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as UserTopup));

    return topups;
  } catch (error) {
    console.error('Error getting topups by plan:', error);
    throw error;
  }
}

/**
 * Get a single user topup by ID
 */
export async function getUserTopupById(topupId: string): Promise<UserTopup | null> {
  try {
    const topupRef = doc(db, COLLECTION_NAME, topupId);
    const topupSnap = await getDoc(topupRef);

    if (topupSnap.exists()) {
      return {
        id: topupSnap.id,
        ...topupSnap.data(),
      } as UserTopup;
    }

    return null;
  } catch (error) {
    console.error('Error getting user topup:', error);
    throw error;
  }
}

/**
 * Create a new user topup
 */
export async function createUserTopup(
  topupData: CreateUserTopupInput
): Promise<string> {
  try {
    const topupsRef = collection(db, COLLECTION_NAME);

    const newTopup = {
      userId: topupData.userId,
      planId: topupData.planId,
      purchaseDate: topupData.purchaseDate,
      paymentMethod: topupData.paymentMethod,
      transactionId: topupData.transactionId,
      isActive: topupData.isActive ?? true,
    };

    const docRef = await addDoc(topupsRef, newTopup);
    return docRef.id;
  } catch (error) {
    console.error('Error creating user topup:', error);
    throw error;
  }
}

/**
 * Update an existing user topup
 */
export async function updateUserTopup(
  topupId: string,
  topupData: UpdateUserTopupInput
): Promise<void> {
  try {
    const topupRef = doc(db, COLLECTION_NAME, topupId);
    const updateData: Record<string, any> = {};

    if (topupData.userId !== undefined) updateData.userId = topupData.userId;
    if (topupData.planId !== undefined) updateData.planId = topupData.planId;
    if (topupData.purchaseDate !== undefined) updateData.purchaseDate = topupData.purchaseDate;
    if (topupData.paymentMethod !== undefined) updateData.paymentMethod = topupData.paymentMethod;
    if (topupData.transactionId !== undefined) updateData.transactionId = topupData.transactionId;
    if (topupData.isActive !== undefined) updateData.isActive = topupData.isActive;

    await updateDoc(topupRef, updateData);
  } catch (error) {
    console.error('Error updating user topup:', error);
    throw error;
  }
}

/**
 * Delete a user topup
 */
export async function deleteUserTopup(topupId: string): Promise<void> {
  try {
    const topupRef = doc(db, COLLECTION_NAME, topupId);
    await deleteDoc(topupRef);
  } catch (error) {
    console.error('Error deleting user topup:', error);
    throw error;
  }
}

/**
 * Toggle active status
 */
export async function toggleTopupActive(
  topupId: string,
  isActive: boolean
): Promise<void> {
  try {
    const topupRef = doc(db, COLLECTION_NAME, topupId);
    await updateDoc(topupRef, { isActive });
  } catch (error) {
    console.error('Error toggling topup active status:', error);
    throw error;
  }
}
