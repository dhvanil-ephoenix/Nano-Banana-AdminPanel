import { Timestamp } from 'firebase/firestore';
import { ImageMap } from './common.types';

export interface OfferPlan {
  id: string;
  name: string;              // Internal name (e.g., "Diwali Promo")
  
  // Frontend Display Fields
  bgImage?: ImageMap;        // Background image for the offer card
  badgeText: string;         // Top red badge (e.g., "24 HOURS ONLY!")
  title: string;             // Main text (e.g., "SPECIAL OFFER")
  subtitle: string;          // Subtext (e.g., "Just for you!")
  price: number;             // e.g., 69
  originalPrice?: number;    // (Optional) For showing a crossed-out discount price
  promptLimit: number;       // Large number display (e.g., 5)
  features: string[];        // Bullet points
  buttonText?: string;       // Custom button text
  
  googleProductId?: string;  // For Android In-App Purchases
  order: number;
  
  // Publishing & Timing Logic
  status: 'draft' | 'active';
  timeLimit: number;           // Time limit in hours (e.g., 12, 24)
  showAfter: number;           // Number variable to show after
  
  // Audit Fields
  createdAt: Timestamp;
  createdBy: string;
  updatedAt?: Timestamp;
  updatedBy?: string;
  
  // Soft Delete
  isDeleted: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}

export interface CreateOfferPlanInput {
  name: string;
  
  bgImage?: ImageMap;
  badgeText: string;
  title: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  promptLimit: number;
  features: string[];
  buttonText?: string;
  
  googleProductId?: string;
  order: number;
  
  status: 'draft' | 'active';
  timeLimit: number;
  showAfter: number;
  
  createdBy: string;
}

export interface UpdateOfferPlanInput {
  name?: string;
  
  bgImage?: ImageMap;
  badgeText?: string;
  title?: string;
  subtitle?: string;
  price?: number;
  originalPrice?: number;
  promptLimit?: number;
  features?: string[];
  buttonText?: string;
  
  googleProductId?: string;
  order?: number;
  
  status?: 'draft' | 'active';
  timeLimit?: number;
  showAfter?: number;
  
  updatedBy?: string;
  
  // Soft Delete
  isDeleted?: boolean;
  deletedAt?: Timestamp;
  deletedBy?: string;
}
