import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/config/firebase-admin';
import { deleteFromS3 } from '@/lib/utils/s3-upload';
import { Timestamp } from 'firebase-admin/firestore';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Verify admin middleware
 */
async function verifyAdmin(request: NextRequest) {
  if (!JWT_SECRET) {
    return null;
  }

  const token = request.cookies.get('admin_token')?.value;
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const userDoc = await adminDb.collection('users').doc(decoded.userId).get();
    
    if (!userDoc.exists) {
      return null;
    }
    
    const user = userDoc.data();
    
    if (user?.role !== 'admin') {
      return null;
    }
    
    return { userId: decoded.userId, ...user };
  } catch (error) {
    console.error('Token verification error:', error);
    return null;
  }
}

/**
 * PUT /api/users/[id]/update
 * Update user and cleanup old S3 photo if changed
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin authentication
    const currentAdmin = await verifyAdmin(request);
    if (!currentAdmin) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { id: userId } = await params;
    const updateData = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get current user data to retrieve old photo URL
    const userDoc = await adminDb.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    const currentUserData = userDoc.data();
    const oldImage = currentUserData?.image;
    const oldPhotoURL = currentUserData?.photoURL;
    const newImage = updateData.image;
    const newPhotoURL = updateData.photoURL;

    // Step 1: Update user in Firestore
    const safeUpdateData = {
      ...updateData,
      updatedAt: Timestamp.now(),
    };
    await adminDb.collection('users').doc(userId).update(safeUpdateData);
    console.log('User updated in Firestore:', userId);

    // Step 2: Delete old photo from S3 if it changed and was an S3 URL
    const oldUrl = (typeof oldImage === 'object' && oldImage?.url) ? oldImage.url : oldPhotoURL;
    const newUrl = (typeof newImage === 'object' && newImage?.url) ? newImage.url : newPhotoURL;
    const hasImageChanged = oldUrl && newUrl && (oldUrl !== newUrl);

    if (hasImageChanged) {
      try {
        const isS3 = (typeof oldImage === 'object' && oldImage?.isS3) ||
                     (oldPhotoURL && (oldPhotoURL.includes('amazonaws.com') || oldPhotoURL.includes('cloudfront.net')));

        if (isS3) {
          // If we have a key in the image map, use it directly (more reliable)
          const keyToDelete = (typeof oldImage === 'object' && oldImage?.key) 
            ? oldImage.key 
            : (oldPhotoURL ? new URL(oldPhotoURL).pathname.substring(1) : null);

          if (keyToDelete) {
            const urlToDelete = (typeof oldImage === 'object' && oldImage?.url) ? oldImage.url : oldPhotoURL;
            if (urlToDelete) {
              await deleteFromS3(urlToDelete);
              console.log('Successfully deleted old user photo from S3:', keyToDelete);
            }
          }
        }
      } catch (s3Error) {
        console.error('Error deleting old S3 user photo (non-critical):', s3Error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'User updated successfully',
    });

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update user' },
      { status: 500 }
    );
  }
}
