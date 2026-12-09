import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/config/firebase-admin';
import { deleteFromS3 } from '@/lib/utils/s3-upload';
import { Timestamp } from 'firebase-admin/firestore';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
const COLLECTION_NAME = 'featured_prompt';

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
 * PUT /api/featured-prompts/[id]/update
 * Update featured prompt and cleanup old S3 image if changed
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

    const { id: promptId } = await params;
    const updateData = await request.json();

    if (!promptId) {
      return NextResponse.json(
        { success: false, message: 'Prompt ID is required' },
        { status: 400 }
      );
    }

    // Get current prompt data to retrieve old image URL
    const promptDoc = await adminDb.collection(COLLECTION_NAME).doc(promptId).get();
    
    if (!promptDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'Featured prompt not found' },
        { status: 404 }
      );
    }

    const currentPromptData = promptDoc.data();
    const oldImage = currentPromptData?.image;
    const oldImageURL = currentPromptData?.url;
    const newImage = updateData.image;
    const newImageURL = updateData.url;

    // Step 1: Update prompt in Firestore
    const safeUpdateData = {
      ...updateData,
      updatedAt: Timestamp.now(),
    };
    await adminDb.collection(COLLECTION_NAME).doc(promptId).update(safeUpdateData);
    console.log('Featured prompt updated in Firestore:', promptId);

    // Step 2: Delete old image from S3 if it changed and was an S3 URL
    const oldUrl = (typeof oldImage === 'object' && oldImage?.url) ? oldImage.url : oldImageURL;
    const newUrl = (typeof newImage === 'object' && newImage?.url) ? newImage.url : newImageURL;
    
    const hasImageChanged = oldUrl && newUrl && (oldUrl !== newUrl);

    if (hasImageChanged) {
      try {
        const isS3 = (typeof oldImage === 'object' && oldImage?.isS3) ||
                     (oldImageURL && (oldImageURL.includes('amazonaws.com') || oldImageURL.includes('cloudfront.net')));

        if (isS3) {
          const keyToDelete = (typeof oldImage === 'object' && oldImage?.key) 
            ? oldImage.key 
            : (oldImageURL ? new URL(oldImageURL).pathname.substring(1) : null);

          if (keyToDelete) {
            const urlToDelete = (typeof oldImage === 'object' && oldImage?.url) ? oldImage.url : oldImageURL;
            if (urlToDelete) {
              await deleteFromS3(urlToDelete);
              console.log('Successfully deleted old image from S3:', keyToDelete);
            }
          }
        }
      } catch (s3Error) {
        console.error('Error deleting old S3 image (non-critical):', s3Error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Featured prompt updated successfully',
    });

  } catch (error) {
    console.error('Error updating featured prompt:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update featured prompt' },
      { status: 500 }
    );
  }
}
