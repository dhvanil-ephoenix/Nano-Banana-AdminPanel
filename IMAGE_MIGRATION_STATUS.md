# Image Field Migration: S3 to CloudFront Status Report

This document tracks the progress of migrating image storage from direct S3 URLs to a structured `ImageMap` (key-based) approach with CloudFront CDN integration.

---

## 🎯 Project Objective
Replace hardcoded S3 bucket URLs (which are subject to change) with a structured `ImageMap` object. This allows the application to dynamically generate CloudFront CDN URLs based on the S3 key, improving performance and maintainability.

---

## ✅ Completed Milestones

### 1. Database Migration
- **Migration Script**: `scripts/migrate-image-keys.js`
- **Execution Status**: Successfully run on live Firestore.
- **Results**: Added `image` map field to the following collections:
    - `prompt` (derived from `url`)
    - `categories` (derived from `iconImage`)
    - `users` (derived from `photoURL`)
    - `album` (derived from `url`)
    - `user_generations` (derived from `imageUrl`)

### 2. Infrastructure & Logic
- **Common Types**: Created `lib/types/common.types.ts` containing the `ImageMap` interface.
- **URL Utility**: Created `lib/utils/image.utils.ts` featuring the `getImageUrl` function.
    - **Logic**: Automatically handles `isS3` flag to choose between CloudFront CDN generation or direct URL fallback.
- **Type Integration**: Updated all primary type files to include the `image` property.

---

## ⏳ Pending Work (Roadmap)

### 3. UI/UX Migration (Current Task)
We must update all components to display images using the new structure.

- [ ] **Prompts Management**: Update table rows, view pages, and modals.
- [ ] **Category Management**: Update category icons and detail views.
- [ ] **User Management**: Update user profile photos in lists and details.
- [ ] **Album**: Update the image grid and selection modals.
- [ ] **User Generations**: Update the generation history gallery.

### 4. Service & Hook Updates
- [ ] **Create/Update Operations**: Update form hooks (e.g., `useAddPromptForm`) to construct the `ImageMap` when a new image is uploaded.
- [ ] **Backend Services**: Update Firestore service files to ensure the `image` field is correctly saved.

### 5. Final Sanitization
- [ ] **Cleanup Script**: Once the UI is 100% migrated, create a script to delete the legacy fields (`url`, `iconImage`, `photoURL`, etc.) to keep the database lean.

---

## 🛠️ Developer Implementation Guide

### Displaying an Image
**DO NOT** use `doc.url` or `doc.photoURL` directly. Use the utility:

```tsx
import { getImageUrl } from '@/lib/utils/image.utils';

// Usage
<img 
  src={getImageUrl(prompt.image, prompt.url)} 
  alt="Display" 
/>
```

### Saving an Image
When saving a new S3 upload, construct the map:

```ts
const newImage = {
  isS3: true,
  key: "categories/sports-icon.png",
  url: "https://xxxxxxxxxx.cloudfront.net/categories/sports-icon.png"
};
```
