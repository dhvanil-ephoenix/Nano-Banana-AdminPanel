# 🔔 Firebase Cloud Messaging (FCM) Push Notifications

## Overview

This implementation provides a complete push notification system for the Nano Banana Admin Panel using Firebase Cloud Messaging (FCM). Admins can send notifications to all users or specific groups through a user-friendly interface.

## 📋 Features

- ✅ **Three Notification Templates**:
  - 🎨 New Prompt notifications
  - 📁 New Category notifications
  - 📢 General announcements

- ✅ **Automatic Token Management**:
  - Fetches FCM tokens from Firestore
  - Removes invalid/expired tokens automatically
  - Supports up to 500 tokens per batch (Firebase limit)

- ✅ **Targeting Options**:
  - Send to all users
  - Send to specific devices
  - Send to specific users

- ✅ **Rich Notifications**:
  - Title and body text
  - Optional images
  - Custom data payload
  - Platform-specific options (Android/iOS)

## 🏗️ Architecture

```
Admin Panel (Next.js)
    ↓
/api/notifications/send (API Route)
    ↓
fcm.service.ts (FCM Service)
    ↓
Firebase Admin SDK
    ↓
Firebase Cloud Messaging
    ↓
User Devices (Mobile App)
```

## 📁 Files Created/Modified

### New Files

1. **`lib/types/notification.types.ts`**
   - TypeScript interfaces for notifications
   - Template types and request/response structures

2. **`lib/services/fcm.service.ts`**
   - Core FCM service logic
   - Token fetching and management
   - Notification sending with batching

3. **`app/api/notifications/send/route.ts`**
   - API endpoint for sending notifications
   - Authentication and validation
   - Request handling

4. **`app/notifications/page.tsx`**
   - Admin UI for sending notifications
   - Form with template selection
   - Real-time preview

5. **`NOTIFICATIONS_README.md`**
   - This documentation file

### Modified Files

1. **`lib/types/device.types.ts`**
   - Added `fcmToken?: string` field to Device interface

2. **`components/Sidebar.tsx`**
   - Added Notifications menu item

3. **`components/GlobalSearch.tsx`**
   - Added Notifications to global search

## 🚀 Setup Instructions

### 1. Firebase Console Configuration

#### Enable FCM API (REQUIRED)

1. Go to [Google Cloud Console - FCM API](https://console.cloud.google.com/apis/library/fcm.googleapis.com)
2. Select your Firebase project
3. Click **"Enable"** button
4. Wait for API to be enabled

#### Verify Service Account Permissions

1. Go to [Google Cloud Console - IAM](https://console.cloud.google.com/iam-admin/iam)
2. Find your service account email
3. Ensure it has one of these roles:
   - **"Firebase Admin SDK"** (recommended)
   - **"Cloud Messaging Admin"**
   - Custom role with **"cloudmessaging.messages.create"** permission

### 2. Environment Variables

Your `.env.local` should already have these (no changes needed):

```bash
# Firebase Admin SDK (Already configured)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
```

### 3. Mobile App Requirements

The mobile app must:

1. **Generate FCM Token** when app starts
2. **Store Token in Firestore** at `/devices/{deviceId}/fcmToken`
3. **Update Token** when it changes

Example mobile app code:

```javascript
// When user logs in or app starts
const fcmToken = await messaging().getToken();

// Store in Firestore
await firestore()
  .collection('devices')
  .doc(deviceId)
  .set({
    fcmToken: fcmToken,
    // ... other device fields
  }, { merge: true });
```

## 📊 Database Structure

### Device Document

```javascript
/devices/{deviceId}
{
  deviceId: "b3ae006042758f96",
  fcmToken: "cX43IRhDTOOG7rsMRsYpzF:APA91b...", // ✅ FCM token
  accountIds: ["userId1", "userId2"],
  accounts: [
    {
      userId: "userId1",
      email: "user@example.com",
      name: "User Name",
      // ...
    }
  ],
  deviceInfo: {
    model: "iPhone 14 Pro",
    os: "iOS 16.5",
    appVersion: "1.0.0"
  },
  createdAt: Timestamp,
  updatedAt: Timestamp,
  firstLoginAt: Timestamp,
  lastLoginAt: Timestamp
}
```

## 🎯 Usage

### Accessing the Notifications Page

1. Navigate to **Notifications** in the sidebar
2. Or use global search (Cmd/Ctrl + K) and search "Notifications"
3. Or go directly to `/notifications`

### Sending a Notification

#### 1. General Announcement

```
Template: General
Message: "New features available! Check them out now."
Action URL: (optional) https://example.com/features
```

#### 2. New Prompt Notification

```
Template: New Prompt
Prompt ID: "prompt123"
Prompt Title: "Sunset Beach Scene"
Prompt Image URL: (optional) https://example.com/image.jpg
Category Name: (optional) "Nature"
```

#### 3. New Category Notification

```
Template: New Category
Category ID: "category456"
Category Name: "Lifestyle"
Category Icon: (optional) https://example.com/icon.png
```

### API Usage

You can also send notifications programmatically:

```typescript
const response = await fetch('/api/notifications/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    template: 'general',
    data: {
      message: 'Hello from API!',
      actionUrl: 'https://example.com'
    }
  }),
});

const result = await response.json();
console.log(result);
// {
//   success: true,
//   message: "Successfully sent 150 notifications, 2 failed",
//   successCount: 150,
//   failureCount: 2,
//   totalDevices: 152
// }
```

## 🔧 Technical Details

### Notification Payload Structure

```typescript
{
  notification: {
    title: "🎨 New Prompt Available!",
    body: "Check out "Sunset Beach" in Nature",
    imageUrl: "https://example.com/image.jpg" // optional
  },
  data: {
    type: "new_prompt",
    promptId: "prompt123",
    promptTitle: "Sunset Beach",
    categoryName: "Nature"
  },
  android: {
    priority: "high",
    notification: {
      sound: "default",
      channelId: "default"
    }
  },
  apns: {
    payload: {
      aps: {
        sound: "default",
        badge: 1
      }
    }
  }
}
```

### Batching

- Firebase Admin SDK supports up to **500 tokens per request**
- The service automatically splits tokens into chunks
- Each chunk is sent separately
- Results are aggregated and returned

### Error Handling

- Invalid tokens are automatically detected
- Failed tokens are removed from Firestore
- Detailed error logging for debugging
- Graceful degradation (partial success is reported)

## 🧪 Testing

### Test Notification Flow

1. **Verify FCM API is enabled**:
   - Go to Google Cloud Console
   - Check if FCM API shows "API Enabled"

2. **Check device has FCM token**:
   - Go to Firestore Console
   - Navigate to `/devices/{deviceId}`
   - Verify `fcmToken` field exists

3. **Send test notification**:
   - Go to `/notifications` page
   - Select "General" template
   - Enter message: "Test notification"
   - Click "Send to All Users"

4. **Verify on mobile device**:
   - Check if notification appears
   - Tap notification to test deep linking

### Debugging

Check browser console and server logs for:

```
✅ Success logs:
- "Found X FCM tokens"
- "Sending notification to X devices..."
- "Chunk 1/2 results: 100 success, 0 failed"
- "Successfully sent X notifications"

❌ Error logs:
- "Error fetching FCM tokens"
- "Token X failed: invalid-registration-token"
- "Error sending notification chunk"
```

## 📈 Monitoring

### Success Metrics

The API returns detailed metrics:

```typescript
{
  success: boolean,           // Overall success
  message: string,            // Human-readable message
  successCount: number,       // Number of successful sends
  failureCount: number,       // Number of failed sends
  totalDevices: number,       // Total devices targeted
  failedTokens?: string[]     // List of failed tokens (optional)
}
```

### Database Cleanup

Invalid tokens are automatically removed from Firestore:

- Tokens that return `invalid-registration-token`
- Tokens that return `registration-token-not-registered`
- Expired tokens

## 🔒 Security

### Authentication

- All API endpoints require admin authentication
- JWT token verification via cookies
- Only authenticated admins can send notifications

### Authorization

- Service account has minimal permissions
- Only `cloudmessaging.messages.create` permission needed
- No access to user data or other Firebase services

### Rate Limiting

Consider adding rate limiting to prevent abuse:

```typescript
// Example: Limit to 10 notifications per hour per admin
const rateLimit = {
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10
};
```

## 🐛 Troubleshooting

### Issue: "No FCM tokens found"

**Solution:**
- Verify mobile app is storing tokens in Firestore
- Check `/devices/{deviceId}/fcmToken` field exists
- Ensure mobile app has notification permissions

### Issue: "FCM API not enabled"

**Solution:**
- Go to Google Cloud Console
- Enable Firebase Cloud Messaging API
- Wait a few minutes for propagation

### Issue: "Invalid service account"

**Solution:**
- Verify service account has correct permissions
- Check IAM roles in Google Cloud Console
- Ensure `FIREBASE_PRIVATE_KEY` is correctly formatted

### Issue: "All notifications failed"

**Solution:**
- Check Firebase Admin SDK initialization
- Verify service account credentials
- Check server logs for detailed errors
- Ensure FCM API is enabled

## 📚 Resources

- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Admin SDK - Send Messages](https://firebase.google.com/docs/cloud-messaging/send-message)
- [FCM Architecture Overview](https://firebase.google.com/docs/cloud-messaging/fcm-architecture)
- [Error Codes Reference](https://firebase.google.com/docs/cloud-messaging/error-codes)

## 🎉 Summary

### What's Implemented

✅ Complete FCM push notification system
✅ Three notification templates (Prompt, Category, General)
✅ Automatic token management and cleanup
✅ Batch sending (up to 500 tokens per request)
✅ Rich notifications with images and data
✅ Admin UI with real-time preview
✅ API endpoint for programmatic sending
✅ Comprehensive error handling and logging

### What You Need to Do

1. ✅ **Verify FCM API is enabled** (2 minutes)
2. ✅ **Verify service account permissions** (1 minute)
3. ✅ **Test sending a notification** (5 minutes)

### Total Setup Time

**~10 minutes** (mostly verification)

---

**🎯 You're all set! The push notification system is ready to use.**

For questions or issues, check the troubleshooting section or review the Firebase documentation.
