import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/config/firebase-admin';
import { deleteFromS3 } from '@/lib/utils/s3-upload';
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
 * DELETE /api/users/[id]/permanent
 * Permanently delete a user and their S3 photo
 */
export async function DELETE(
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

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get user data to retrieve photo URL
    const userDoc = await adminDb.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    const userData = userDoc.data();
    const image = userData?.image;
    const photoURL = userData?.photoURL;

    // Step 1: Delete user from Firestore
    await adminDb.collection('users').doc(userId).delete();
    console.log('User deleted from Firestore:', userId);

    // Step 2: Delete photo from S3 if exists
    if (image || photoURL) {
      try {
        const isS3 = (typeof image === 'object' && image?.isS3) ||
                     (photoURL && (photoURL.includes('amazonaws.com') || photoURL.includes('cloudfront.net')));

        if (isS3) {
          // If we have a key in the image map, use it directly (more reliable)
          const keyToDelete = (typeof image === 'object' && image?.key) 
            ? image.key 
            : (photoURL ? new URL(photoURL).pathname.substring(1) : null);

          if (keyToDelete) {
            const urlToDelete = (typeof image === 'object' && image?.url) ? image.url : photoURL;
            if (urlToDelete) {
              await deleteFromS3(urlToDelete);
              console.log('Successfully deleted user photo from S3:', keyToDelete);
            }
          }
        }
      } catch (s3Error) {
        console.error('Error deleting S3 photo (non-critical):', s3Error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'User permanently deleted successfully',
    });

  } catch (error) {
    console.error('Error permanently deleting user:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to permanently delete user' },
      { status: 500 }
    );
  }
}
