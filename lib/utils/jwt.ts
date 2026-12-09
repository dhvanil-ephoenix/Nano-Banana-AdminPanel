import jwt, { SignOptions } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || '';

if (!JWT_SECRET) {
  console.error('❌ CRITICAL: JWT_SECRET environment variable is not set!');
}

export interface JWTPayload {
  userId: string;
  uid: string;
  email: string;
  name?: string;              // User name (optional)
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * Verify JWT token
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    if (!JWT_SECRET) {
      throw new Error('JWT_SECRET not configured');
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any;

    return {
      userId: decoded.userId,
      uid: decoded.userId, // Use userId as uid for Firebase
      email: decoded.email,
      name: decoded.name,  // Include name if present
      role: decoded.role,
      iat: decoded.iat,
      exp: decoded.exp,
    };
  } catch (error) {
    console.error('JWT verification error:', error);
    return null;
  }
}

/**
 * Sign JWT token
 */
export function signToken(payload: Omit<JWTPayload, 'iat' | 'exp'>, expiresIn: string | number = '7d'): string {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET not configured');
  }

  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: expiresIn 
  } as SignOptions);
}
