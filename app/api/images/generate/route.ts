import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/utils/jwt';
import { getAuth } from 'firebase-admin/auth';
import { admin } from '@/config/firebase-admin';
import axios from 'axios';

const IMAGE_API_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_API_BASE_URL || 'http://localhost:3002';
const IMAGE_API_VERSION = process.env.NEXT_PUBLIC_IMAGE_API_VERSION || 'v1';
const FIREBASE_API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

/**
 * Exchange custom token for ID token using Firebase REST API
 */
async function exchangeCustomTokenForIdToken(customToken: string): Promise<string> {
  try {
    const response = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${FIREBASE_API_KEY}`,
      {
        token: customToken,
        returnSecureToken: true,
      }
    );

    // console.log(FIREBASE_API_KEY)
    // console.log(customToken)
    // console.log(response.data)

    return response.data.idToken;
  } catch (error: any) {
    console.error('Error exchanging custom token for ID token:', error.response?.data || error.message);
    throw new Error('Failed to exchange custom token for ID token');
  }
}

export async function POST(request: NextRequest) {
  try {
    // Ensure Firebase Admin is initialized
    if (!admin.apps.length) {
      return NextResponse.json(
        { success: false, message: 'Firebase Admin not initialized' },
        { status: 500 }
      );
    }

    // Get JWT from cookie
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Verify JWT
    const decoded = await verifyToken(token);
    
    if (!decoded || !decoded.uid) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    // Get request body
    const body = await request.json();
    const { 
      prompt,
      images,                    // NEW - Array of image URLs
      type,                      // NEW - Generation type
      defaultModel,              // NEW - REQUIRED from app settings
      forceDefaultModel,         // NEW - REQUIRED from app settings
      preferredModel,            // NEW - OPTIONAL
      fallbackModelSequence,     // NEW - OPTIONAL from app settings
      saveToFile,                // NEW - OPTIONAL
      tryPrompt,                 // NEW - OPTIONAL flag from try prompt page
      // Legacy fields (for backward compatibility)
      provider,
      model,
      inputImageUrl
    } = body;

    // Validate required fields
    if (!prompt) {
      return NextResponse.json(
        { success: false, message: 'Missing required field: prompt' },
        { status: 400 }
      );
    }
    
    // Check if using new API structure
    const isNewStructure = defaultModel !== undefined && forceDefaultModel !== undefined;
    
    if (isNewStructure) {
      // Validate new structure required fields
      if (!defaultModel || !defaultModel.provider || !defaultModel.model) {
        return NextResponse.json(
          { success: false, message: 'Missing or invalid required field: defaultModel (must have provider and model)' },
          { status: 400 }
        );
      }
      
      if (forceDefaultModel === undefined || forceDefaultModel === null) {
        return NextResponse.json(
          { success: false, message: 'Missing required field: forceDefaultModel' },
          { status: 400 }
        );
      }
    } else if (!provider || !model) {
      // Legacy structure validation
      return NextResponse.json(
        { success: false, message: 'Missing required fields: provider and model (or use new structure with defaultModel and forceDefaultModel)' },
        { status: 400 }
      );
    }

    // Step 1: Create Firebase custom token with additional claims
    const auth = getAuth();
    
    // Add custom claims (email, name, etc.) if available in JWT
    const additionalClaims: Record<string, any> = {};
    if (decoded.email) {
      additionalClaims.email = decoded.email;
    }
    if (decoded.role) {
      additionalClaims.role = decoded.role;
    }
    
    const customToken = await auth.createCustomToken(decoded.uid, additionalClaims);

    // Step 2: Exchange custom token for ID token
    const idToken = await exchangeCustomTokenForIdToken(customToken);

    // Step 3: Build request body for external Image API
    let imageApiBody: any;
    
    if (isNewStructure) {
      // NEW API STRUCTURE
      imageApiBody = {
        prompt,
        
        // Images (NEW)
        ...(images && images.length > 0 && { images }),
        
        // Type (NEW)
        ...(type && { type }),
        
        // From App Settings (REQUIRED)
        defaultModel,
        forceDefaultModel,
        
        // Preferred model (OPTIONAL)
        ...(preferredModel && { preferredModel }),
        
        // Fallback sequence (OPTIONAL - only if not forcing default)
        ...(!forceDefaultModel && fallbackModelSequence && fallbackModelSequence.length > 0 && {
          fallbackModelSequence
        }),
        
        // Storage option (OPTIONAL)
        ...(saveToFile !== undefined && { saveToFile }),
        
        // Try prompt flag (OPTIONAL)
        ...(tryPrompt !== undefined && { tryPrompt }),
      };
    } else {
      // LEGACY API STRUCTURE (backward compatibility)
      imageApiBody = {
        prompt,
        provider,
        model,
        ...(inputImageUrl && { inputImageUrl }),
        ...(tryPrompt !== undefined && { tryPrompt }),
      };
    }

    // Step 4: Call Image Generation API with ID token
    const imageResponse = await axios.post(
      `${IMAGE_API_BASE_URL}/api/${IMAGE_API_VERSION}/images/generate`,
      imageApiBody,
      {
        headers: {
          'accept': 'application/json',
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        timeout: 300000, // 5 minutes timeout
      }
    );

    // Return the response from Image API
    return NextResponse.json(imageResponse.data);
  } catch (error: any) {
    console.error('Error in image generation proxy:', error);
    
    // Handle axios errors
    if (error.response) {
      // Image API returned an error
      return NextResponse.json(
        {
          success: false,
          message: error.response.data?.message || 'Image generation failed',
          details: error.response.data,
        },
        { status: error.response.status }
      );
    } else if (error.request) {
      // Check if it's a timeout error
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        return NextResponse.json(
          { 
            success: false, 
            message: 'Image generation is taking longer than expected. The image may still be processing. Please try again in a moment.' 
          },
          { status: 504 } // Gateway Timeout
        );
      }
      
      // No response from Image API (connection error)
      return NextResponse.json(
        { success: false, message: 'No response from Image API. Please check if the service is running.' },
        { status: 503 }
      );
    } else {
      // Other errors
      return NextResponse.json(
        { success: false, message: error.message || 'Failed to generate image' },
        { status: 500 }
      );
    }
  }
}
