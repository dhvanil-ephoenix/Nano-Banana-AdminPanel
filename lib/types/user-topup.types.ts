import { Timestamp } from 'firebase/firestore';

export interface UserTopup {
  id: string;
  userId: string;
  planId: string;
  purchaseDate: Timestamp;
  paymentMethod: string;
  transactionId: string;
  isActive: boolean;
}

export interface CreateUserTopupInput {
  userId: string;
  planId: string;
  purchaseDate: Timestamp;
  paymentMethod: string;
  transactionId: string;
  isActive?: boolean;
}

export interface UpdateUserTopupInput {
  userId?: string;
  planId?: string;
  purchaseDate?: Timestamp;
  paymentMethod?: string;
  transactionId?: string;
  isActive?: boolean;
}
