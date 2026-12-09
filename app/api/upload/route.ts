import { NextRequest, NextResponse } from 'next/server';
import { uploadToS3, getContentType, isValidImageFile, isValidFileSize } from '@/lib/utils/s3-upload';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = (formData.get('folder') as string) || 'prompts';

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!isValidImageFile(file.name)) {
      return NextResponse.json(
        { success: false, message: 'Invalid file type. Only images are allowed (JPG, PNG, GIF, WebP, SVG).' },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    if (!isValidFileSize(file.size, 5)) {
      return NextResponse.json(
        { success: false, message: 'File size exceeds 5MB limit' },
        { status: 400 }
      );
    }

    // Convert to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Get content type
    const contentType = getContentType(file.name);

    const explicitKey = formData.get('explicitKey') as string;

    // Upload to S3
    const { url, key } = await uploadToS3(buffer, file.name, folder, contentType, true, explicitKey);

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      url: url,
      key: key,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fileUrl = searchParams.get('url');

    if (!fileUrl) {
      return NextResponse.json(
        { success: false, message: 'No file URL provided' },
        { status: 400 }
      );
    }

    // Only allow deleting files from our own S3 bucket or CloudFront
    const isS3Url = fileUrl.includes('.s3.') || fileUrl.includes('amazonaws.com');
    const isCloudFrontUrl = fileUrl.includes('cloudfront.net');
    
    if (!isS3Url && !isCloudFrontUrl) {
      return NextResponse.json(
        { success: false, message: 'Invalid file URL' },
        { status: 400 }
      );
    }

    const { deleteFromS3 } = await import('@/lib/utils/s3-upload');
    await deleteFromS3(fileUrl);

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete file' },
      { status: 500 }
    );
  }
}
