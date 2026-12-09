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
  TopupPlan,
  CreateTopupPlanInput,
  UpdateTopupPlanInput,
} from '@/lib/types/topup-plan.types';

const COLLECTION_NAME = 'topup_plans';

/**
 * Get all topup plans
 */
export async function getAllTopupPlans(): Promise<TopupPlan[]> {
  try {
    const plansRef = collection(db, COLLECTION_NAME);
    const q = query(plansRef, orderBy('order', 'asc'));
    const querySnapshot = await getDocs(q);

    const plans: TopupPlan[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as TopupPlan));

    return plans;
  } catch (error) {
    console.error('Error getting topup plans:', error);
    throw error;
  }
}

/**
 * Get active topup plans only
 */
export async function getActiveTopupPlans(): Promise<TopupPlan[]> {
  try {
    const plansRef = collection(db, COLLECTION_NAME);
    const q = query(
      plansRef,
      where('isActive', '==', true),
      orderBy('order', 'asc')
    );
    const querySnapshot = await getDocs(q);

    const plans: TopupPlan[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as TopupPlan));

    return plans;
  } catch (error) {
    console.error('Error getting active topup plans:', error);
    throw error;
  }
}

/**
 * Get a single topup plan by ID
 */
export async function getTopupPlanById(planId: string): Promise<TopupPlan | null> {
  try {
    const planRef = doc(db, COLLECTION_NAME, planId);
    const planSnap = await getDoc(planRef);

    if (planSnap.exists()) {
      return {
        id: planSnap.id,
        ...planSnap.data(),
      } as TopupPlan;
    }

    return null;
  } catch (error) {
    console.error('Error getting topup plan:', error);
    throw error;
  }
}

/**
 * Create a new topup plan
 */
export async function createTopupPlan(
  planData: CreateTopupPlanInput
): Promise<string> {
  try {
    const plansRef = collection(db, COLLECTION_NAME);

    const newPlan = {
      name: planData.name,
      price: planData.price,
      currency: planData.currency,
      promptLimit: planData.promptLimit,
      features: planData.features,
      isActive: planData.isActive ?? true,
      order: planData.order,
      googleProductId: planData.googleProductId || '',
      createdAt: Timestamp.now(),
      createdBy: planData.createdBy,
    };

    const docRef = await addDoc(plansRef, newPlan);
    return docRef.id;
  } catch (error) {
    console.error('Error creating topup plan:', error);
    throw error;
  }
}

/**
 * Update an existing topup plan
 */
export async function updateTopupPlan(
  planId: string,
  planData: UpdateTopupPlanInput
): Promise<void> {
  try {
    const planRef = doc(db, COLLECTION_NAME, planId);
    const updateData: Record<string, any> = {};

    if (planData.name !== undefined) updateData.name = planData.name;
    if (planData.price !== undefined) updateData.price = planData.price;
    if (planData.currency !== undefined) updateData.currency = planData.currency;
    if (planData.promptLimit !== undefined) updateData.promptLimit = planData.promptLimit;
    if (planData.features !== undefined) updateData.features = planData.features;
    if (planData.isActive !== undefined) updateData.isActive = planData.isActive;
    if (planData.order !== undefined) updateData.order = planData.order;
    if (planData.googleProductId !== undefined) updateData.googleProductId = planData.googleProductId;

    // Add updatedBy and updatedAt fields
    if (planData.updatedBy !== undefined) {
      updateData.updatedBy = planData.updatedBy;
      updateData.updatedAt = Timestamp.now();
    }

    await updateDoc(planRef, updateData);
  } catch (error) {
    console.error('Error updating topup plan:', error);
    throw error;
  }
}

/**
 * Delete a topup plan
 */
export async function deleteTopupPlan(planId: string): Promise<void> {
  try {
    const planRef = doc(db, COLLECTION_NAME, planId);
    await deleteDoc(planRef);
  } catch (error) {
    console.error('Error deleting topup plan:', error);
    throw error;
  }
}

/**
 * Toggle active status
 */
export async function toggleTopupPlanActive(
  planId: string,
  isActive: boolean,
  updatedBy: string
): Promise<void> {
  try {
    const planRef = doc(db, COLLECTION_NAME, planId);
    await updateDoc(planRef, { isActive, updatedBy, updatedAt: Timestamp.now() });
  } catch (error) {
    console.error('Error toggling topup plan active status:', error);
    throw error;
  }
}
