/**
 * Migration Script: Fix Broken Timestamps
 * 
 * This script scans the specified collections (categories, prompt, users)
 * for the `updatedAt` field. If it finds that `updatedAt` was accidentally 
 * saved as a plain JSON object (e.g. { seconds: X, nanoseconds: Y, type: "firestore/timestamp/1.0" })
 * it will convert it back into a proper Firestore Timestamp.
 * 
 * Usage:
 *   Dry run (only shows what would be changed):
 *   node scripts/migrate-broken-timestamps.js --dry-run
 * 
 *   Actual migration (will update Firestore):
 *   node scripts/migrate-broken-timestamps.js
 */

const admin = require('firebase-admin');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
    console.log('[SUCCESS] Firebase Admin initialized successfully');
  } catch (error) {
    console.error('[ERROR] Firebase Admin initialization error:', error);
    process.exit(1);
  }
}

const db = admin.firestore();

// Configuration
const COLLECTIONS_TO_SCAN = ['categories', 'prompt', 'users'];
const FIELD_TO_CHECK = 'updatedAt';

// Parse arguments
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');

/**
 * Checks if a value is a broken client-serialized timestamp map
 */
function isBrokenTimestamp(value) {
  if (!value || typeof value !== 'object') return false;
  
  // A true Firestore Timestamp in the Admin SDK is an instance of admin.firestore.Timestamp.
  // It has a toDate() function.
  if (value instanceof admin.firestore.Timestamp || typeof value.toDate === 'function') {
    return false;
  }

  // Check if it matches the broken JSON structure
  return (
    'seconds' in value &&
    'nanoseconds' in value &&
    (value.type === 'firestore/timestamp/1.0' || Object.keys(value).length <= 3) // some might just have seconds and nanoseconds
  );
}

async function migrateBrokenTimestamps() {
  console.log(`\n[START] Starting migration: Fix Broken Timestamps in field '${FIELD_TO_CHECK}'...`);
  if (isDryRun) {
    console.log('[MODE] DRY RUN ENABLED - No changes will be written to Firestore.');
  } else {
    console.log('[MODE] LIVE RUN - Changes WILL be written to Firestore.');
  }
  console.log('================================================\n');

  try {
    let grandTotalFound = 0;
    let grandTotalBroken = 0;

    for (const collectionName of COLLECTIONS_TO_SCAN) {
      console.log(`\nScanning collection: [${collectionName}]...`);
      
      const snapshot = await db.collection(collectionName).get();
      
      if (snapshot.empty) {
        console.log(`[WARNING] No documents found in collection ${collectionName}.`);
        continue;
      }

      console.log(`[INFO] Found ${snapshot.size} documents in ${collectionName}`);
      grandTotalFound += snapshot.size;

      let batch = db.batch();
      let batchCount = 0;
      let collectionBrokenCount = 0;
      const BATCH_SIZE = 500;

      for (const doc of snapshot.docs) {
        const data = doc.data();
        const value = data[FIELD_TO_CHECK];

        if (isBrokenTimestamp(value)) {
          collectionBrokenCount++;
          grandTotalBroken++;
          
          const newTimestamp = new admin.firestore.Timestamp(value.seconds, value.nanoseconds);
          
          // Format exactly like Firebase Console: "29 April 2026 at 14:01:15 UTC+5:30"
          const date = newTimestamp.toDate();
          const formatter = new Intl.DateTimeFormat('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'shortOffset',
            hour12: false
          });
          
          // The formatter outputs "29 April 2026 at 14:01:15 GMT+5:30" or similar depending on the environment
          // We replace "GMT" with "UTC" and adjust separators to match the requested format
          const upcomingDateStr = formatter.format(date).replace(',', ' at').replace(/GMT|UTC/g, 'UTC');
          
          if (isDryRun) {
            console.log(`[DRY RUN] Doc ${doc.id} in ${collectionName}: Will update ${FIELD_TO_CHECK} to => ${upcomingDateStr}`);
          } else {
            console.log(`[FIX] Doc ${doc.id} in ${collectionName}: Converting broken map to true Timestamp (=> ${upcomingDateStr})`);
            batch.update(doc.ref, {
              [FIELD_TO_CHECK]: newTimestamp
            });
            batchCount++;

            if (batchCount >= BATCH_SIZE) {
              await batch.commit();
              console.log(`\n[COMMIT] Committed batch of ${batchCount} updates for ${collectionName}\n`);
              batch = db.batch();
              batchCount = 0;
            }
          }
        }
      }

      if (!isDryRun && batchCount > 0) {
        await batch.commit();
        console.log(`\n[COMMIT] Committed final batch of ${batchCount} updates for ${collectionName}\n`);
      }

      console.log(`[RESULT] Collection ${collectionName} finished. Found ${collectionBrokenCount} broken timestamps.`);
    }

    // Summary
    console.log('\n================================================');
    console.log('[SUCCESS] Migration completed successfully!');
    console.log('================================================');
    console.log(`[INFO] Total documents scanned: ${grandTotalFound}`);
    console.log(`[INFO] Total broken timestamps found: ${grandTotalBroken}`);
    if (isDryRun) {
      console.log(`[INFO] Dry run finished. Run without --dry-run to apply these fixes.`);
    } else {
      console.log(`[INFO] All broken timestamps have been replaced successfully.`);
    }
    console.log('================================================\n');

  } catch (error) {
    console.error('\n[ERROR] Migration failed:', error);
    throw error;
  }
}

// Run migration
migrateBrokenTimestamps()
  .then(() => {
    console.log('[SUCCESS] Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('[ERROR] Script failed:', error);
    process.exit(1);
  });
