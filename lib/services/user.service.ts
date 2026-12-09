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
  limit,
  where,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  User,
  CreateUserInput,
  UpdateUserInput,
  LoginHistory,
  CreateLoginHistoryInput,
} from '@/lib/types/user.types';

const COLLECTION_NAME = 'users';
const LOGIN_HISTORY_SUBCOLLECTION = 'loginHistory';
const PROMPTS_COLLECTION = 'prompt'; // For cleaning up user likes/saves

/**
 * Get all users from Firestore
 * Filtering is done client-side to avoid complex indexes
 */
export async function getAllUsers(
  includeDeleted: boolean = false
): Promise<User[]> {
  try {
    const usersRef = collection(db, COLLECTION_NAME);

    // Simplified query - just order by createdAt (no where clause to avoid index requirement)
    const q = query(usersRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const users: User[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as User));

    // Filter client-side if needed
    if (!includeDeleted) {
      return users.filter(user => user.isDeleted !== true);
    }

    return users;
  } catch (error) {
    console.error('Error getting users:', error);
    throw error;
  }
}

/**
 * Get only regular users (role = 'user', not admin)
 * Excludes deleted users
 */
export async function getRegularUsers(): Promise<User[]> {
  try {
    const usersRef = collection(db, COLLECTION_NAME);

    // Server-side filtering to optimize read operations
    const q = query(
      usersRef,
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);

    const users: User[] = querySnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as User))
      .filter(user => user.role !== 'admin');

    return users;
  } catch (error) {
    console.error('Error getting regular users:', error);
    throw error;
  }
}

/**
 * Get all deleted users
 * Filtering is done client-side to avoid complex indexes
 */
export async function getDeletedUsers(): Promise<User[]> {
  try {
    const usersRef = collection(db, COLLECTION_NAME);

    // Get all users and filter client-side
    const querySnapshot = await getDocs(usersRef);

    const users: User[] = querySnapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as User))
      .filter(user => user.isDeleted === true)
      .sort((a, b) => {
        const aTime = a.deletedAt?.toMillis() || 0;
        const bTime = b.deletedAt?.toMillis() || 0;
        return bTime - aTime; // Descending
      });

    return users;
  } catch (error) {
    console.error('Error getting deleted users:', error);
    throw error;
  }
}

/**
 * Get the IDs of all users flagged as test users
 * Used by Test Mode filtering across the admin panel
 */
export async function getTestUserIds(): Promise<Set<string>> {
  try {
    const usersRef = collection(db, COLLECTION_NAME);
    const q = query(usersRef, where('isTestUser', '==', true));
    const querySnapshot = await getDocs(q);

    return new Set(querySnapshot.docs.map((doc) => doc.id));
  } catch (error) {
    console.error('Error getting test user ids:', error);
    return new Set();
  }
}

/**
 * Get a single user by ID
 */
export async function getUserById(userId: string, includeDeleted: boolean = false): Promise<User | null> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      console.warn('Invalid userId provided to getUserById:', userId);
      return null;
    }

    const userRef = doc(db, COLLECTION_NAME, userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const user = {
        id: userSnap.id,
        ...userSnap.data(),
      } as User;

      // if (!includeDeleted && user.isDeleted) {
      //   return null;
      // }

      return user;
    }

    return null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}

/**
 * Get users by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    if (!email || typeof email !== 'string' || email.trim() === '') {
      console.warn('Invalid email provided to getUserByEmail:', email);
      return null;
    }

    const usersRef = collection(db, COLLECTION_NAME);
    const q = query(usersRef, where('email', '==', email), limit(1));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
      } as User;
    }

    return null;
  } catch (error) {
    console.error('Error getting user by email:', error);
    return null;
  }
}

/**
 * Create a new user
 */
export async function createUser(userData: CreateUserInput): Promise<string> {
  try {
    const now = Timestamp.now();
    const usersRef = collection(db, COLLECTION_NAME);

    const newUser = {
      ...userData,
      photoURL: userData.photoURL || '',
      image: userData.image || null,
      role: userData.role || 'user',
      createdAt: now,
      lastLogin: now,
      isDeleted: false,
    };

    const docRef = await addDoc(usersRef, newUser);
    return docRef.id;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

/**
 * Update an existing user
 */
export async function updateUser(
  userId: string,
  userData: UpdateUserInput
): Promise<void> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      throw new Error('Invalid userId provided to updateUser');
    }

    const updateData: Record<string, any> = {};

    if (userData.email !== undefined) updateData.email = userData.email;
    if (userData.language !== undefined) updateData.language = userData.language;
    if (userData.name !== undefined) updateData.name = userData.name;
    if (userData.photoURL !== undefined) updateData.photoURL = userData.photoURL;
    if (userData.image !== undefined) updateData.image = userData.image;
    if (userData.provider !== undefined) updateData.provider = userData.provider;
    if (userData.role !== undefined) updateData.role = userData.role;
    if (userData.password !== undefined) updateData.password = userData.password;

    // Generation tracking fields
    if (userData.generatedCount !== undefined) updateData.generatedCount = userData.generatedCount;
    if (userData.currentPeriodCount !== undefined) updateData.currentPeriodCount = userData.currentPeriodCount;
    if (userData.lastResetDate !== undefined) updateData.lastResetDate = userData.lastResetDate;

    if (userData.isDeleted !== undefined) updateData.isDeleted = userData.isDeleted;
    if (userData.deletedAt !== undefined) updateData.deletedAt = userData.deletedAt;
    if (userData.deletedBy !== undefined) updateData.deletedBy = userData.deletedBy;

    // Bonus and topup fields
    if (userData.bonusImage !== undefined) updateData.bonusImage = userData.bonusImage;
    if (userData.bonusImageCount !== undefined) updateData.bonusImageCount = userData.bonusImageCount;
    if (userData.hasReceivedReviewBonus !== undefined) updateData.hasReceivedReviewBonus = userData.hasReceivedReviewBonus;
    if (userData.topupRemainingCount !== undefined) updateData.topupRemainingCount = userData.topupRemainingCount;
    if (userData.weeklyGenerationCount !== undefined) updateData.weeklyGenerationCount = userData.weeklyGenerationCount;
    if (userData.topupLinkedSubscriptionId !== undefined) updateData.topupLinkedSubscriptionId = userData.topupLinkedSubscriptionId;
    if (userData.country !== undefined) updateData.country = userData.country;
    if (userData.isTestUser !== undefined) updateData.isTestUser = userData.isTestUser;

    // Call API endpoint to update user and cleanup old S3 photo
    const response = await fetch(`/api/users/${userId}/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Failed to update user');
    }
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

/**
 * Update user's last login timestamp
 */
export async function updateLastLogin(userId: string): Promise<void> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      console.warn('Invalid userId provided to updateLastLogin:', userId);
      return;
    }

    const userRef = doc(db, COLLECTION_NAME, userId);
    await updateDoc(userRef, {
      lastLogin: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating last login:', error);
  }
}

/**
 * Soft delete a user (mark as deleted)
 */
export async function softDeleteUser(
  userId: string,
  deletedBy: string
): Promise<void> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      throw new Error('Invalid userId provided to softDeleteUser');
    }

    const userRef = doc(db, COLLECTION_NAME, userId);
    await updateDoc(userRef, {
      isDeleted: true,
      deletedAt: Timestamp.now(),
      deletedBy: deletedBy,
    });
  } catch (error) {
    console.error('Error soft deleting user:', error);
    throw error;
  }
}

/**
 * Restore a soft-deleted user
 */
export async function restoreUser(userId: string): Promise<void> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      throw new Error('Invalid userId provided to restoreUser');
    }

    const userRef = doc(db, COLLECTION_NAME, userId);
    await updateDoc(userRef, {
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
    });
  } catch (error) {
    console.error('Error restoring user:', error);
    throw error;
  }
}

/**
 * Permanently delete a user (hard delete)
 * Also removes all their likes and saves from prompts
 */
export async function permanentlyDeleteUser(
  userId: string,
  onProgress?: (message: string) => void
): Promise<void> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      throw new Error('Invalid userId provided to permanentlyDeleteUser');
    }

    onProgress?.('Fetching user data...');
    const user = await getUserById(userId, true);

    // Step 1: Remove user's likes and saves from all prompts
    try {
      // Get all prompts
      const promptsRef = collection(db, PROMPTS_COLLECTION);
      const promptsSnapshot = await getDocs(promptsRef);

      let hasLikes = false;
      let hasSaves = false;

      for (const promptDoc of promptsSnapshot.docs) {
        const promptId = promptDoc.id;
        const promptData = promptDoc.data();
        let needsUpdate = false;
        let likesDecrement = 0;
        let savesDecrement = 0;

        // Remove from likes subcollection
        try {
          const likeDocRef = doc(db, PROMPTS_COLLECTION, promptId, 'likes', userId);
          const likeDoc = await getDoc(likeDocRef);
          if (likeDoc.exists()) {
            if (!hasLikes) {
              onProgress?.('Removing likes...');
              hasLikes = true;
            }
            await deleteDoc(likeDocRef);
            likesDecrement = 1;
            needsUpdate = true;
          }
        } catch (likeError) {
          console.error(`Error removing like from prompt ${promptId}:`, likeError);
        }

        // Remove from saves subcollection
        try {
          const saveDocRef = doc(db, PROMPTS_COLLECTION, promptId, 'saves', userId);
          const saveDoc = await getDoc(saveDocRef);
          if (saveDoc.exists()) {
            if (!hasSaves) {
              onProgress?.('Removing saves...');
              hasSaves = true;
            }
            await deleteDoc(saveDocRef);
            savesDecrement = 1;
            needsUpdate = true;
          }
        } catch (saveError) {
          console.error(`Error removing save from prompt ${promptId}:`, saveError);
        }

        // Update prompt counts
        if (needsUpdate) {
          try {
            const promptDocRef = doc(db, PROMPTS_COLLECTION, promptId);
            const updateData: Record<string, number> = {};

            if (likesDecrement > 0) {
              const newLikesCount = Math.max(0, (promptData.likesCount || 0) - likesDecrement);
              updateData.likesCount = newLikesCount;
            }

            if (savesDecrement > 0) {
              const newSavesCount = Math.max(0, (promptData.savesCount || 0) - savesDecrement);
              updateData.savesCount = newSavesCount;
            }

            if (Object.keys(updateData).length > 0) {
              await updateDoc(promptDocRef, updateData);
            }
          } catch (updateError) {
            console.error(`Error updating counts for prompt ${promptId}:`, updateError);
          }
        }
      }

    } catch (cleanupError) {
      console.error('Error cleaning up user likes/saves (non-critical):', cleanupError);
      // Don't throw - continue with user deletion
    }

    // Step 2: Call API endpoint to delete user and S3 photo
    onProgress?.('Deleting user and photo...');

    const response = await fetch(`/api/users/${userId}/permanent`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'Failed to delete user');
    }

    onProgress?.('Done');
  } catch (error) {
    console.error('Error permanently deleting user:', error);
    throw error;
  }
}

/**
 * Get multiple users by their IDs
 */
export async function getUsersByIds(userIds: string[]): Promise<User[]> {
  try {
    const validUserIds = userIds.filter(
      (id) => id && typeof id === 'string' && id.trim() !== ''
    );

    if (validUserIds.length === 0) {
      return [];
    }

    const users = await Promise.all(
      validUserIds.map(async (userId) => {
        try {
          const user = await getUserById(userId);
          return user;
        } catch (err) {
          console.error(`Error fetching user ${userId}:`, err);
          return null;
        }
      })
    );

    return users.filter((user): user is User => user !== null);
  } catch (error) {
    console.error('Error getting users by IDs:', error);
    return [];
  }
}

/**
 * Get user info (name and photo) by ID
 */
export async function getUserInfo(userId: string): Promise<{ name: string; photoURL: string } | null> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      console.warn('Invalid userId provided to getUserInfo:', userId);
      return null;
    }

    const user = await getUserById(userId);
    if (user) {
      return {
        name: user.name || 'Unknown',
        photoURL: user.photoURL || '',
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting user info:', error);
    return null;
  }
}

// ============================================
// LOGIN HISTORY OPERATIONS (Subcollection)
// ============================================

export async function addLoginHistory(
  userId: string,
  loginData: CreateLoginHistoryInput
): Promise<string> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      throw new Error('Invalid userId provided to addLoginHistory');
    }

    const loginHistoryRef = collection(
      db,
      COLLECTION_NAME,
      userId,
      LOGIN_HISTORY_SUBCOLLECTION
    );

    const newLoginHistory = {
      loginTime: Timestamp.now(),
      deviceInfo: loginData.deviceInfo,
      deviceId: loginData.deviceId,
    };

    const docRef = await addDoc(loginHistoryRef, newLoginHistory);
    return docRef.id;
  } catch (error) {
    console.error('Error adding login history:', error);
    throw error;
  }
}

export async function getLoginHistory(
  userId: string,
  limitCount: number = 50
): Promise<LoginHistory[]> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      console.warn('Invalid userId provided to getLoginHistory:', userId);
      return [];
    }

    const loginHistoryRef = collection(
      db,
      COLLECTION_NAME,
      userId,
      LOGIN_HISTORY_SUBCOLLECTION
    );

    const q = query(
      loginHistoryRef,
      orderBy('loginTime', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);

    const loginHistory: LoginHistory[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as LoginHistory));

    return loginHistory;
  } catch (error) {
    console.error('Error getting login history:', error);
    return [];
  }
}

export async function getRecentLoginHistory(
  userId: string,
  count: number = 10
): Promise<LoginHistory[]> {
  return getLoginHistory(userId, count);
}

export async function deleteLoginHistory(
  userId: string,
  loginHistoryId: string
): Promise<void> {
  try {
    if (!userId || !loginHistoryId) {
      throw new Error('Invalid userId or loginHistoryId');
    }

    const loginHistoryDocRef = doc(
      db,
      COLLECTION_NAME,
      userId,
      LOGIN_HISTORY_SUBCOLLECTION,
      loginHistoryId
    );
    await deleteDoc(loginHistoryDocRef);
  } catch (error) {
    console.error('Error deleting login history:', error);
    throw error;
  }
}

export async function getLoginHistoryCount(userId: string): Promise<number> {
  try {
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      return 0;
    }

    const loginHistoryRef = collection(
      db,
      COLLECTION_NAME,
      userId,
      LOGIN_HISTORY_SUBCOLLECTION
    );
    const querySnapshot = await getDocs(loginHistoryRef);

    return querySnapshot.size;
  } catch (error) {
    console.error('Error getting login history count:', error);
    return 0;
  }
}
