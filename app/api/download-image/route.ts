import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Download Image Proxy API
 * Proxies image downloads from S3 to avoid CORS issues
 * 
 * Usage: GET /api/download-image?url={encodedImageUrl}
 */
export async function GET(request: NextRequest) {
  try {
    // Get image URL from query parameter
    const searchParams = request.nextUrl.searchParams;
    const imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: 'Missing image URL parameter' },
        { status: 400 }
      );
    }

    // Validate URL format
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(imageUrl);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: 'Invalid image URL format' },
        { status: 400 }
      );
    }

    // Validate URL is from allowed S3 domains (security check)
    const allowedDomains = [
      'nano-banana-ai-images.s3.ap-south-1.amazonaws.com',
      'nano-banana-ai-images.s3.amazonaws.com',
      's3.ap-south-1.amazonaws.com',
      's3.amazonaws.com',
      'cloudfront.net',
      'd2qpjqxyfvas5m.cloudfront.net',
    ];

    const isAllowed = allowedDomains.some(domain => 
      parsedUrl.hostname.includes(domain) || parsedUrl.hostname === domain
    );

    if (!isAllowed) {
      console.error('Blocked download from unauthorized domain:', parsedUrl.hostname);
      return NextResponse.json(
        { success: false, message: 'Image URL domain not allowed' },
        { status: 403 }
      );
    }

    // Fetch image from S3 using axios
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 30000, // 30 seconds timeout
      headers: {
        'User-Agent': 'Nano-Banana-Admin-Panel',
      },
    });

    // Get content type from response headers or default to image/png
    const contentType = response.headers['content-type'] || 'image/png';
    
    // Get content length if available
    const contentLength = response.headers['content-length'];

    // Return image as response with appropriate headers
    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
    };

    if (contentLength) {
      headers['Content-Length'] = contentLength;
    }

    return new NextResponse(response.data, {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error('Error in download proxy:', error);
    
    // Handle axios errors
    if (error.response) {
      return NextResponse.json(
        { 
          success: false, 
          message: `Failed to fetch image from S3: ${error.response.statusText}` 
        },
        { status: error.response.status }
      );
    } else if (error.code === 'ECONNABORTED') {
      return NextResponse.json(
        { success: false, message: 'Download timeout. Image may be too large.' },
        { status: 504 }
      );
    } else {
      return NextResponse.json(
        { success: false, message: 'Failed to download image' },
        { status: 500 }
      );
    }
  }
}
