# 🚀 FCM Push Notifications - Quick Setup Guide

## ✅ Implementation Complete!

The FCM push notification system has been implemented with **Firestore-based templates**.

---

## 📋 Setup Steps

### **Step 1: Run the Seed Script** (REQUIRED)

You need to run this script to create notification templates in Firestore:

```bash
node scripts/seed-notification-templates.js
```

This will create 3 notification templates:
- 📢 **General Announcement** - For general messages
- 🎨 **New Prompt** - For new prompt notifications
- 📁 **New Category** - For new category notifications

### **Step 2: Verify Firebase Console** (2 minutes)

#### Enable FCM API:
1. Go to: https://console.cloud.google.com/apis/library/fcm.googleapis.com
2. Select your Firebase project
3. Click "Enable" (if not already enabled)

#### Verify Service Account:
1. Go to: https://console.cloud.google.com/iam-admin/iam
2. Find your service account
3. Ensure it has "Firebase Admin SDK" or "Cloud Messaging Admin" role

### **Step 3: Test Notifications** (5 minutes)

1. Navigate to `/notifications` in your admin panel
2. Select a template (e.g., "General Announcement")
3. Fill in the required fields
4. Click "Send to All Users"
5. Check your mobile device for the notification

---

## 📊 How It Works

### **Template-Based System**

Notifications are now template-based and stored in Firestore:

```
Collection: notification_templates
├── Document 1: General Announcement
│   ├── type: "general"
│   ├── title: "📢 Announcement"
│   ├── body: "{{message}}"
│   ├── fields: [{ name: "message", label: "Message", ... }]
│   └── ...
├── Document 2: New Prompt
│   ├── type: "new_prompt"
│   ├── title: "🎨 New Prompt Available!"
│   ├── body: "Check out "{{promptTitle}}"..."
│   └── ...
└── Document 3: New Category
    └── ...
```

### **Template Variables**

Templates support variable replacement using `{{variableName}}` syntax:

- `{{message}}` - Replaced with actual message
- `{{promptTitle}}` - Replaced with prompt title
- `{{categoryName}}` - Replaced with category name

### **Conditional Sections**

Templates also support conditional sections:

```
{{#categoryName}} in {{categoryName}}{{/categoryName}}
```

This shows " in CategoryName" only if categoryName is provided.

---

## 🎯 Features

✅ **Template Management**
- Templates stored in Firestore
- Easy to add/edit templates without code changes
- Dynamic form fields based on template

✅ **Flexible Notifications**
- Support for text, URL, and textarea fields
- Required and optional fields
- Field validation and help text

✅ **Real-time Preview**
- See notification preview before sending
- Variable replacement in preview
- Conditional section handling

✅ **Robust Sending**
- Batch sending (up to 500 tokens per request)
- Automatic invalid token cleanup
- Detailed success/failure reporting

---

## 📁 Files Structure

### **New Files Created:**

```
lib/
├── types/
│   └── notification.types.ts          # Updated with template types
├── services/
│   ├── fcm.service.ts                 # Updated for template-based sending
│   └── notification-template.service.ts  # NEW - Template fetching
app/
├── api/
│   └── notifications/
│       └── send/
│           └── route.ts               # Updated API route
└── notifications/
    └── page.tsx                       # Updated UI with template loading
scripts/
└── seed-notification-templates.js    # NEW - Seed script
```

---

## 🔧 Customization

### **Adding New Templates**

1. Edit `scripts/seed-notification-templates.js`
2. Add your template to the `NOTIFICATION_TEMPLATES` array:

```javascript
{
  type: 'custom_type',
  name: 'Custom Template',
  title: '🎉 {{title}}',
  body: '{{message}}',
  icon: 'star',
  description: 'Your custom template description',
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'text',
      required: true,
      placeholder: 'Enter title...',
      helpText: 'The title of your notification'
    },
    {
      name: 'message',
      label: 'Message',
      type: 'textarea',
      required: true,
      placeholder: 'Enter message...',
      helpText: 'The message content'
    }
  ],
  isActive: true,
  order: 4
}
```

3. Run the seed script again:
```bash
node scripts/seed-notification-templates.js
```

### **Editing Existing Templates**

You can edit templates directly in Firestore Console:

1. Go to Firestore Console
2. Navigate to `notification_templates` collection
3. Edit any template document
4. Changes will reflect immediately in the admin panel

---

## 🧪 Testing

### **Test Notification Flow:**

1. **Verify templates exist:**
   - Go to Firestore Console
   - Check `notification_templates` collection
   - Should see 3 documents

2. **Send test notification:**
   - Go to `/notifications` page
   - Select "General Announcement"
   - Enter message: "Test notification from admin panel"
   - Click "Send to All Users"

3. **Check mobile device:**
   - Notification should appear
   - Tap to test deep linking (if URL provided)

---

## 📚 Documentation

- **Full Guide:** `NOTIFICATIONS_README.md`
- **This File:** Quick setup reference

---

## ⚠️ Important Notes

1. **Run seed script first** - Templates must exist in Firestore
2. **FCM API must be enabled** - Check Google Cloud Console
3. **Service account needs permissions** - Check IAM settings
4. **Mobile app must store FCM tokens** - In `devices/{deviceId}/fcmToken`

---

## 🎉 Summary

### **What's Done:**
✅ Template-based notification system
✅ Firestore integration for templates
✅ Dynamic form generation
✅ Real-time preview
✅ Seed script for easy setup
✅ Updated UI matching your design pattern

### **What You Need to Do:**
1. ⚠️ Run seed script: `node scripts/seed-notification-templates.js`
2. ⚠️ Verify FCM API enabled
3. ⚠️ Test sending a notification

### **Total Time:** ~10 minutes

---

**🚀 Ready to send notifications!**

Run the seed script and start sending push notifications to your users.
