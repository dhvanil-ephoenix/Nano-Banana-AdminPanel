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
 * DELETE /api/categories/[id]/permanent
 * Permanently delete a category and its S3 icon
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

    const { id: categoryId } = await params;

    if (!categoryId) {
      return NextResponse.json(
        { success: false, message: 'Category ID is required' },
        { status: 400 }
      );
    }

    // Get category data to retrieve icon URL
    const categoryDoc = await adminDb.collection('categories').doc(categoryId).get();
    
    if (!categoryDoc.exists) {
      return NextResponse.json(
        { success: false, message: 'Category not found' },
        { status: 404 }
      );
    }

    const categoryData = categoryDoc.data();
    const image = categoryData?.image;
    const iconURL = categoryData?.iconImage;

    // Step 1: Delete category from Firestore
    await adminDb.collection('categories').doc(categoryId).delete();
    console.log('Category deleted from Firestore:', categoryId);

    // Step 2: Delete icon from S3 if exists
    if (image || iconURL) {
      try {
        const isS3 = (typeof image === 'object' && image?.isS3) ||
                     (iconURL && (iconURL.includes('amazonaws.com') || iconURL.includes('cloudfront.net')));

        if (isS3) {
          // If we have a key in the image map, use it directly (more reliable)
          const keyToDelete = (typeof image === 'object' && image?.key) 
            ? image.key 
            : (iconURL ? new URL(iconURL).pathname.substring(1) : null);

          if (keyToDelete) {
            const urlToDelete = (typeof image === 'object' && image?.url) ? image.url : iconURL;
            if (urlToDelete) {
              await deleteFromS3(urlToDelete);
              console.log('Successfully deleted category icon from S3:', keyToDelete);
            }
          }
        }
      } catch (s3Error) {
        console.error('Error deleting S3 icon (non-critical):', s3Error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Category permanently deleted successfully',
    });

  } catch (error) {
    console.error('Error permanently deleting category:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to permanently delete category' },
      { status: 500 }
    );
  }
}
