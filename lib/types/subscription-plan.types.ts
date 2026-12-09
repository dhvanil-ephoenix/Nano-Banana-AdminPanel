import { Timestamp } from 'firebase/firestore';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  currency: string;
  durationDays: number;
  generationLimit: number;
  weeklyLimit: number;
  features: string[];
  isActive: boolean;
  order: number;
  googleProductId?: string;
  createdAt: Timestamp;
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
}

export interface CreateSubscriptionPlanInput {
  name: string;
  price: string;
  currency: string;
  durationDays: number;
  generationLimit: number;
  weeklyLimit: number;
  features: string[];
  isActive?: boolean;
  order: number;
  googleProductId?: string;
  createdBy: string;
}

export interface UpdateSubscriptionPlanInput {
  name?: string;
  price?: string;
  currency?: string;
  durationDays?: number;
  generationLimit?: number;
  weeklyLimit?: number;
  features?: string[];
  isActive?: boolean;
  order?: number;
  googleProductId?: string;
  updatedBy?: string;
}
