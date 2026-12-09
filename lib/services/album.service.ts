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
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { AlbumImage, CreateAlbumImageInput } from '@/lib/types/album.types';

const COLLECTION_NAME = 'album';

/**
 * Get all album images ordered by upload date (newest first)
 */
export async function getAlbumImages(): Promise<AlbumImage[]> {
  try {
    const albumRef = collection(db, COLLECTION_NAME);
    const q = query(albumRef, orderBy('uploadedAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const images: AlbumImage[] = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as AlbumImage));

    return images;
  } catch (error) {
    console.error('Error getting album images:', error);
    throw error;
  }
}

/**
 * Add a new image to the album
 */
export async function addAlbumImage(input: CreateAlbumImageInput): Promise<string> {
  try {
    const albumRef = collection(db, COLLECTION_NAME);

    const newImage = {
      url: input.url,
      image: input.image || null,
      name: input.name,
      size: input.size,
      uploadedAt: Timestamp.now(),
      uploadedBy: input.uploadedBy,
      description: input.description || '',
      tags: input.tags || [],
    };

    const docRef = await addDoc(albumRef, newImage);
    return docRef.id;
  } catch (error) {
    console.error('Error adding album image:', error);
    throw error;
  }
}

/**
 * Delete an image from the album (Firestore only)
 * S3 cleanup is handled separately via /api/upload delete
 */
export async function deleteAlbumImage(imageId: string): Promise<void> {
  try {
    const imageRef = doc(db, COLLECTION_NAME, imageId);
    await deleteDoc(imageRef);
  } catch (error) {
    console.error('Error deleting album image:', error);
    throw error;
  }
}

/**
 * Get a single album image by ID
 */
export async function getAlbumImageById(imageId: string): Promise<AlbumImage | null> {
  try {
    const imageRef = doc(db, COLLECTION_NAME, imageId);
    const imageSnap = await getDoc(imageRef);

    if (imageSnap.exists()) {
      return {
        id: imageSnap.id,
        ...imageSnap.data(),
      } as AlbumImage;
    }

    return null;
  } catch (error) {
    console.error('Error getting album image:', error);
    throw error;
  }
}

/**
 * Update an existing album image
 */
export async function updateAlbumImage(imageId: string, input: Partial<CreateAlbumImageInput>): Promise<void> {
  try {
    const imageRef = doc(db, COLLECTION_NAME, imageId);
    const updateData: any = {
      ...input,
      updatedAt: Timestamp.now(),
    };

    // Remove undefined values to avoid Firebase errors
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    await updateDoc(imageRef, updateData);
  } catch (error) {
    console.error('Error updating album image:', error);
    throw error;
  }
}
