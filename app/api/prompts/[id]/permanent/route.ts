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
 * DELETE /api/prompts/[id]/permanent
 * Permanently delete a prompt and its S3 image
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

    const { id: promptId } = await params;

    if (!promptId) {
      return NextResponse.json(
        { success: false, message: 'Prompt ID is required' },
        { status: 400 }
      );
    }

    // Get prompt data to retrieve image URL
    const promptDoc = await adminDb.collection('prompt').doc(promptId).get();
    
    if (!promptDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'Prompt not found' },
        { status: 404 }
      );
    }

    const promptData = promptDoc.data();
    const image = promptData?.image;
    const imageURL = promptData?.url;

    // Step 1: Delete prompt from Firestore
    await adminDb.collection('prompt').doc(promptId).delete();
    console.log('Prompt deleted from Firestore:', promptId);

    // Step 2: Delete image from S3 if exists
    if (image || imageURL) {
      try {
        const isS3 = (typeof image === 'object' && image?.isS3) ||
                     (imageURL && (imageURL.includes('amazonaws.com') || imageURL.includes('cloudfront.net')));

        if (isS3) {
          // If we have a key in the image map, use it directly (more reliable)
          const keyToDelete = (typeof image === 'object' && image?.key) 
            ? image.key 
            : (imageURL ? new URL(imageURL).pathname.substring(1) : null);

          if (keyToDelete) {
            const urlToDelete = (typeof image === 'object' && image?.url) ? image.url : imageURL;
            if (urlToDelete) {
              await deleteFromS3(urlToDelete);
              console.log('Successfully deleted image from S3:', keyToDelete);
            }
          }
        }
      } catch (s3Error) {
        console.error('Error deleting S3 image (non-critical):', s3Error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Prompt permanently deleted successfully',
    });

  } catch (error) {
    console.error('Error permanently deleting prompt:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to permanently delete prompt' },
      { status: 500 }
    );
  }
}
