import { ImageMap } from './common.types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  image?: ImageMap;
  photoURL: string;
  role: string;
  provider: string;
  language: string;
  createdAt?: any;
  lastLogin?: any;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: AuthUser;
  token?: string;
}
