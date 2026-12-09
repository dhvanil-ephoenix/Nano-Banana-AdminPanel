/**
 * LISTING SCRIPT: Audit Non-S3 Images (prompts & categories)
 *
 * This script scans the `prompt` and `categories` collections and lists
 * all documents where the image is NOT stored in S3 (image.isS3 === false).
 *
 * Excludes documents where isDeleted: true.
 *
 * This is useful for identifying external URLs, Pexels images, or 
 * Pixabay mock data that hasn't been migrated to S3.
 *
 * Usage:
 *   node scripts/list-non-s3-images.js
 */

require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');

if (!admin.apps.length) {
  try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    if (serviceAccountPath) {
      const serviceAccount = require(serviceAccountPath);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('[SUCCESS] Firebase Admin initialized with service account');
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
      console.log('[SUCCESS] Firebase Admin initialized with environment credentials');
    }
  } catch (error) {
    console.error('[ERROR] Firebase Admin initialization failed:', error);
    process.exit(1);
  }
}

const db = admin.firestore();

async function auditCollection(collectionName, displayLabel, labelField) {
  console.log('\n' + '='.repeat(72));
  console.log(`  AUDITING: ${displayLabel}`);
  console.log('='.repeat(72));

  const snapshot = await db.collection(collectionName).get();

  if (snapshot.empty) {
    console.log(`[INFO] No documents found in ${collectionName}`);
    return { total: 0, nonS3: 0 };
  }

  console.log(`[INFO] Scanning ${snapshot.size} documents...\n`);

  let nonS3Count = 0;

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const id = doc.id;
    const label = data[labelField] || id;

    // Exclude deleted documents
    if (data.isDeleted === true) {
      return;
    }

    // Check if image object exists and isS3 is false
    const image = data.image;
    
    if (image && image.isS3 === false) {
      nonS3Count += 1;
      console.log(`[NON-S3] ${label} (${id})`);
      console.log(`         URL: ${image.url}\n`);
    } else if (!image) {
      // Also report if image field is missing entirely
      console.log(`[MISSING] ${label} (${id})`);
      console.log(`          No image field found.\n`);
    }
  });

  return {
    total: snapshot.size,
    nonS3: nonS3Count,
  };
}

async function main() {
  console.log('================================================================');
  console.log('  Non-S3 Image Audit Script');
  console.log('================================================================');
  console.log('  Scanning for documents where image.isS3 is false');
  console.log('================================================================\n');

  const results = {};

  results.prompts = await auditCollection('prompt', 'Prompts', 'title');
  results.categories = await auditCollection('categories', 'Categories', 'name');

  console.log('\n' + '='.repeat(72));
  console.log('  FINAL AUDIT SUMMARY');
  console.log('='.repeat(72));
  
  console.log('\n  Prompts:');
  console.log(`    Total Scanned : ${results.prompts.total}`);
  console.log(`    Non-S3 Images : ${results.prompts.nonS3}`);

  console.log('\n  Categories:');
  console.log(`    Total Scanned : ${results.categories.total}`);
  console.log(`    Non-S3 Images : ${results.categories.nonS3}`);

  console.log('\n' + '='.repeat(72) + '\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n[ERROR] Audit failed:', error);
    process.exit(1);
  });
