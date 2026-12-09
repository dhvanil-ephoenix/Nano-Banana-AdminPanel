import { Timestamp } from 'firebase/firestore';

export interface TopupPlan {
  id: string;
  name: string;
  price: string;
  currency: string;
  promptLimit: number;
  features: string[];
  isActive: boolean;
  order: number;
  googleProductId?: string;
  createdAt: Timestamp;
  createdBy: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
}

export interface CreateTopupPlanInput {
  name: string;
  price: string;
  currency: string;
  promptLimit: number;
  features: string[];
  isActive?: boolean;
  order: number;
  googleProductId?: string;
  createdBy: string;
}

export interface UpdateTopupPlanInput {
  name?: string;
  price?: string;
  currency?: string;
  promptLimit?: number;
  features?: string[];
  isActive?: boolean;
  order?: number;
  googleProductId?: string;
  updatedBy?: string;
}
