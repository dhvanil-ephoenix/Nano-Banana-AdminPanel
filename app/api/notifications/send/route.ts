import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/utils/jwt';
import { sendPushNotification } from '@/lib/services/fcm.service';
import { SendNotificationRequest } from '@/lib/types/notification.types';

/**
 * Send Push Notification API
 * POST /api/notifications/send
 * 
 * Sends push notifications to user devices via Firebase Cloud Messaging
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }

    const decoded = await verifyToken(token);
    
    if (!decoded || !decoded.uid) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    // Parse request body
    const body: SendNotificationRequest = await request.json();

    // Validate required fields
    if (!body.templateId) {
      return NextResponse.json(
        { success: false, message: 'Missing required field: templateId' },
        { status: 400 }
      );
    }

    if (!body.data || typeof body.data !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Missing or invalid field: data' },
        { status: 400 }
      );
    }

    console.log(`Sending notification with template ${body.templateId} from admin: ${decoded.email || decoded.uid}`);

    // Add sentBy to request
    const requestWithSentBy: SendNotificationRequest = {
      ...body,
      sentBy: decoded.uid,
    };

    // Send notification
    const result = await sendPushNotification(
      requestWithSentBy,
      decoded.email,
      decoded.name
    );

    // Log result
    console.log(`Notification result: ${result.successCount} success, ${result.failureCount} failed`);

    return NextResponse.json(result, {
      status: result.success ? 200 : 500,
    });
  } catch (error: any) {
    console.error('Error in send notification API:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || 'Failed to send notification',
        successCount: 0,
        failureCount: 0,
        totalDevices: 0,
      },
      { status: 500 }
    );
  }
}
