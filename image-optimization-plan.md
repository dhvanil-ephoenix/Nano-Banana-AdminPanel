# Image Optimization & Dual CDN Implementation Plan

This document outlines the production-ready strategy for optimizing image delivery in the Fotoyan application. By using a dual-bucket and dual-CDN approach with identical object keys, we improve mobile performance without requiring database migrations.

---

## 1. AWS Infrastructure Setup (Bucket B)

### Step 1: Create the Thumbnail S3 Bucket
1.  **Name**: `fotoyan-thumbnails` (or your preferred name).
2.  **Region**: Must be the same as your Original bucket.
3.  **Permissions**:
    *   **Block all public access**: ON.
    *   **Origin Access Control (OAC)**: This will be configured in the CloudFront step.

### Step 2: Create the Thumbnail CloudFront Distribution
1.  **Origin Domain**: Select the new `fotoyan-thumbnails` bucket.
2.  **Origin Access**: Select **Origin access control settings (recommended)**.
    *   Create a new OAC and click "Copy Policy".
3.  **Cache Policy**: Select `CachingOptimized`.
4.  **Price Class**: Choose based on your target audience (e.g., "Use all edge locations").
5.  **Finalize**: Save and copy the **CloudFront Domain Name** (e.g., `https://d123.cloudfront.net`).

### Step 3: Update Bucket Policy
1.  Navigate to your **S3 Bucket -> Permissions**.
2.  Edit the **Bucket Policy**.
3.  Paste the policy provided by CloudFront to allow secure access.

---

## 2. Environment Configuration

Update your `.env` file with the following keys:

```bash
# Thumbnail CDN Configuration
NEXT_PUBLIC_THUMBNAIL_CDN_URL="https://your-new-cdn.cloudfront.net"
AWS_S3_THUMBNAIL_BUCKET_NAME="fotoyan-thumbnails"
```

---

## 3. Implementation Logic

### A. Processing Library (`sharp`)
We will use `sharp` to process images at upload time. The system will detect and preserve the original file extension to ensure object keys remain identical.

### B. Dual-Bucket Parallel Upload
The upload utility will be refactored to perform two uploads simultaneously:
1.  **Original**: High-resolution file to the Original Bucket.
2.  **Thumbnail**: Compressed (max 600px width) file to the Thumbnail Bucket.
3.  **Identity**: Both files share the same `key` (e.g., `prompts/123.jpg`).

### C. Size-Aware URL Resolver
The `getImageUrl` utility will be updated to switch the CDN base URL dynamically:
*   `getImageUrl(image, 'full')` -> Uses Original CDN.
*   `getImageUrl(image, 'thumb')` -> Uses Thumbnail CDN.

---

## 4. Legacy Migration Strategy

To handle the 1,000+ existing images, we will implement a migration script: `scripts/sync-thumbnails.js`.

**Workflow:**
1.  Scan the Original S3 Bucket for all objects.
2.  For each object, check if a corresponding file exists in the Thumbnail Bucket.
3.  If missing:
    - Download original buffer.
    - Resize and compress (preserving extension).
    - Upload to Thumbnail Bucket.

---

## 5. Development Roadmap

1.  **Step 1**: Install `sharp` dependency.
2.  **Step 2**: Update `AppSettings` types and UI to store the new CDN URL.
3.  **Step 3**: Modify `lib/utils/s3-upload.ts` for Dual-Bucket support.
4.  **Step 4**: Update `/api/upload` to trigger the dual-upload pipeline.
5.  **Step 5**: Update `lib/utils/image.utils.ts` for size-aware resolution.
6.  **Step 6**: Execute the Migration Script.

---

> [!NOTE]
> This plan ensures **Zero Downtime** and **Zero Database Changes**. Existing images will continue to work while thumbnails are being generated in the background.
