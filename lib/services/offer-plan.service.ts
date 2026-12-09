import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { OfferPlan, CreateOfferPlanInput, UpdateOfferPlanInput } from '../types/offer-plan.types';

const COLLECTION_NAME = 'offer_plan';
const offersRef = collection(db, COLLECTION_NAME);

export async function getAllOfferPlans(): Promise<OfferPlan[]> {
  try {
    const q = query(
      offersRef,
      where('isDeleted', '==', false),
      orderBy('order', 'asc')
    );
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as OfferPlan[];
  } catch (error) {
    console.error('Error getting offer plans:', error);
    throw error;
  }
}

export async function getOfferPlanById(id: string): Promise<OfferPlan | null> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists() || snapshot.data()?.isDeleted) {
      return null;
    }
    
    return {
      id: snapshot.id,
      ...snapshot.data()
    } as OfferPlan;
  } catch (error) {
    console.error('Error getting offer plan by id:', error);
    throw error;
  }
}

export async function createOfferPlan(input: CreateOfferPlanInput): Promise<string> {
  try {
    const cleanInput = Object.fromEntries(Object.entries(input).filter(([_, v]) => v !== undefined));
    const newOffer = {
      ...cleanInput,
      isDeleted: false,
      createdAt: Timestamp.now(),
    };
    
    const docRef = await addDoc(offersRef, newOffer);
    return docRef.id;
  } catch (error) {
    console.error('Error creating offer plan:', error);
    throw error;
  }
}

export async function updateOfferPlan(id: string, input: UpdateOfferPlanInput): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    
    const cleanInput = Object.fromEntries(Object.entries(input).filter(([_, v]) => v !== undefined));
    const updateData = {
      ...cleanInput,
      updatedAt: Timestamp.now(),
    };
    
    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating offer plan:', error);
    throw error;
  }
}

export async function softDeleteOfferPlan(id: string, deletedBy: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      isDeleted: true,
      deletedAt: Timestamp.now(),
      deletedBy,
      status: 'deleted',
    });
  } catch (error) {
    console.error('Error soft deleting offer plan:', error);
    throw error;
  }
}

export async function getDeletedOfferPlans(): Promise<OfferPlan[]> {
  try {
    const q = query(
      offersRef,
      where('isDeleted', '==', true),
      orderBy('deletedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as OfferPlan[];
  } catch (error) {
    console.error('Error getting deleted offer plans:', error);
    throw error;
  }
}

export async function restoreOfferPlan(id: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
      status: 'draft',
    });
  } catch (error) {
    console.error('Error restoring offer plan:', error);
    throw error;
  }
}

export async function permanentlyDeleteOfferPlan(id: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error permanently deleting offer plan:', error);
    throw error;
  }
}
