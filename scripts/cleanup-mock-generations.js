/**
 * CLEANUP SCRIPT: Remove Mock Data from user_generations
 *
 * This script identifies and deletes documents in the `user_generations`
 * collection that contain mock images from Pixabay (used during testing).
 *
 * Identification criteria:
 * 1. image.url matches a mock image URL
 * 2. imageUrl (legacy) matches a mock image URL
 * 3. metadata.mockData is true (safeguard)
 *
 * Mock Images:
 * - https://cdn.pixabay.com/photo/2022/12/29/21/30/ai-7685862_1280.jpg
 * - https://cdn.pixabay.com/photo/2023/12/21/01/14/ai-generated-8460967_1280.jpg
 * - https://cdn.pixabay.com/photo/2023/02/04/14/18/underwater-7767303_1280.jpg
 * - https://cdn.pixabay.com/photo/2023/03/15/20/46/background-7855414_1280.jpg
 * - https://cdn.pixabay.com/photo/2024/07/15/14/23/ai-generated-8896962_1280.jpg
 * - https://cdn.pixabay.com/photo/2024/08/27/16/47/ai-generated-9002035_1280.jpg
 *
 * Usage:
 *   node scripts/cleanup-mock-generations.js
 *   node scripts/cleanup-mock-generations.js --dry-run
 */

require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');

const BATCH_SIZE = 500;
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');

const MOCK_IMAGES = [
  'https://cdn.pixabay.com/photo/2022/12/29/21/30/ai-7685862_1280.jpg',
  'https://cdn.pixabay.com/photo/2023/12/21/01/14/ai-generated-8460967_1280.jpg',
  'https://cdn.pixabay.com/photo/2023/02/04/14/18/underwater-7767303_1280.jpg',
  'https://cdn.pixabay.com/photo/2023/03/15/20/46/background-7855414_1280.jpg',
  'https://cdn.pixabay.com/photo/2024/07/15/14/23/ai-generated-8896962_1280.jpg',
  'https://cdn.pixabay.com/photo/2024/08/27/16/47/ai-generated-9002035_1280.jpg'
];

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

async function cleanupMockGenerations() {
  const collectionName = 'user_generations';
  const displayLabel = 'User Generations Mock Cleanup';

  console.log('\n' + '='.repeat(72));
  console.log(`  ${displayLabel}`);
  console.log('='.repeat(72));

  const snapshot = await db.collection(collectionName).get();

  if (snapshot.empty) {
    console.log(`[INFO] No documents found in ${collectionName}`);
    return;
  }

  console.log(`[INFO] Found ${snapshot.size} documents in ${collectionName}\n`);

  let batch = db.batch();
  let batchCount = 0;

  const stats = {
    total: snapshot.size,
    mockDetected: 0,
    deleted: 0,
    skipped: 0,
    samples: [],
  };

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const id = doc.id;
    const imageUrl = data.imageUrl || (data.image && data.image.url) || '';
    const isMockData = data.metadata && data.metadata.mockData === true;
    
    const isMockImage = MOCK_IMAGES.includes(imageUrl);

    if (isMockImage || isMockData) {
      stats.mockDetected += 1;

      if (stats.samples.length < 10) {
        stats.samples.push({
          id,
          imageUrl,
          isMockData,
          userId: data.userId || 'unknown'
        });
      }

      console.log(`${isDryRun ? '[PREVIEW]' : '[DELETE]'} ${id} (User: ${data.userId || '?'})`);
      console.log(`          URL: ${imageUrl}`);
      console.log(`          Mock Metadata: ${isMockData}\n`);

      if (!isDryRun) {
        batch.delete(doc.ref);
        batchCount += 1;
        stats.deleted += 1;

        if (batchCount >= BATCH_SIZE) {
          await batch.commit();
          console.log(`[COMMIT] ${displayLabel}: committed ${batchCount} deletions\n`);
          batch = db.batch();
          batchCount = 0;
        }
      }
    } else {
      stats.skipped += 1;
    }
  }

  if (!isDryRun && batchCount > 0) {
    await batch.commit();
    console.log(`[COMMIT] ${displayLabel}: committed final ${batchCount} deletions\n`);
  }

  // Print Summary
  console.log('\n' + '-'.repeat(72));
  console.log(`  Summary: ${displayLabel}`);
  console.log('-'.repeat(72));
  console.log(`  Total documents       : ${stats.total}`);
  console.log(`  Mock data detected    : ${stats.mockDetected}`);
  console.log(`  ${isDryRun ? 'Would delete' : 'Deleted'}               : ${stats.deleted}`);
  console.log(`  Skipped (valid data)  : ${stats.skipped}`);

  if (stats.samples.length > 0) {
    console.log('\n  Sample detections:');
    stats.samples.forEach((sample, index) => {
      console.log(`  ${index + 1}. ${sample.id} (User: ${sample.userId})`);
      console.log(`     URL: ${sample.imageUrl}`);
      console.log(`     Mock Metadata: ${sample.isMockData}`);
    });
  }
}

async function main() {
  console.log('================================================================');
  console.log('  User Generations Mock Data Cleanup');
  console.log('================================================================');
  console.log(`  Mode       : ${isDryRun ? 'Dry Run (preview only)' : 'Live (DELETION ENABLED)'}`);
  console.log(`  Collection : user_generations`);
  console.log('  Target     : Pixabay mock images & metadata.mockData=true');
  console.log('================================================================\n');

  if (!isDryRun) {
    console.log('[WARNING] This will PERMANENTLY DELETE documents from Firestore.');
    console.log('[TIP] Run with --dry-run first to preview changes.\n');
  }

  await cleanupMockGenerations();

  console.log('\n' + '='.repeat(72));
  if (isDryRun) {
    console.log('  Dry run complete. No Firestore changes were made.');
    console.log('  Remove --dry-run to execute the deletions.');
  } else {
    console.log('  Cleanup complete. Mock data has been removed.');
  }
  console.log('='.repeat(72) + '\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n[ERROR] Cleanup failed:', error);
    process.exit(1);
  });
