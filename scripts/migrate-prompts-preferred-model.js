/**
 * Migration Script: Add preferredModel field to all existing prompts
 * 
 * This script adds the preferredModel field to all prompts in the database
 * that don't already have this field. The default model will be set to:
 * - Provider: gemini
 * - Model: gemini-2.5-flash-image
 * 
 * This is required for the new per-prompt model selection feature.
 * 
 * IMPORTANT: Run this script ONCE before using the preferred model feature.
 * 
 * Usage:
 *   node scripts/migrate-prompts-preferred-model.js
 * 
 * Dry Run (preview only):
 *   node scripts/migrate-prompts-preferred-model.js --dry-run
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

// Default model configuration
const DEFAULT_PREFERRED_MODEL = {
  provider: 'gemini',
  model: 'gemini-2.5-flash-image',
};

/**
 * Dry run - preview only (NO DATABASE CHANGES)
 */
async function dryRunMigration() {
  console.log('\n🔍 DRY RUN MODE - No changes will be made\n');
  console.log('================================================\n');
  console.log('[INFO] Default model configuration:');
  console.log(`       Provider: ${DEFAULT_PREFERRED_MODEL.provider}`);
  console.log(`       Model: ${DEFAULT_PREFERRED_MODEL.model}\n`);

  try {
    // Get all prompts
    const promptsRef = db.collection('prompt');
    const snapshot = await promptsRef.get();

    if (snapshot.empty) {
      console.log('[WARNING] No prompts found in the database.');
      return;
    }

    console.log(`[INFO] Found ${snapshot.size} prompts in total\n`);

    let totalToUpdate = 0;
    let totalToSkip = 0;

    // Process each prompt (NO BATCH OPERATIONS - PREVIEW ONLY)
    for (const doc of snapshot.docs) {
      const data = doc.data();

      // Check if prompt already has preferredModel field
      if (data.preferredModel !== undefined) {
        totalToSkip++;
        console.log(`[SKIP] ${data.title} (already has preferredModel)`);
      } else {
        totalToUpdate++;
        console.log(`[PREVIEW] ${data.title} (ID: ${doc.id})`);
        console.log(`          → Would set to: Google Gemini - Gemini 2.5 Flash Image`);
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 DRY RUN SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total prompts:               ${snapshot.size}`);
    console.log(`Would be updated:            ${totalToUpdate}`);
    console.log(`Would be skipped:            ${totalToSkip}`);
    console.log('='.repeat(60));

    if (totalToUpdate > 0) {
      console.log('\n💡 Run without --dry-run to apply changes:');
      console.log('   node scripts/migrate-prompts-preferred-model.js\n');
    } else {
      console.log('\n✅ All prompts already have preferredModel field!\n');
    }

  } catch (error) {
    console.error('\n❌ Error during dry run:', error);
    process.exit(1);
  }
}

/**
 * Main migration function (ACTUAL DATABASE CHANGES)
 */
async function migratePromptsPreferredModel() {
  console.log('\n[START] Starting migration: Add preferredModel field to prompts...');
  console.log('================================================\n');
  console.log('[INFO] Default model configuration:');
  console.log(`       Provider: ${DEFAULT_PREFERRED_MODEL.provider}`);
  console.log(`       Model: ${DEFAULT_PREFERRED_MODEL.model}\n`);

  try {
    // Get all prompts
    const promptsRef = db.collection('prompt');
    const snapshot = await promptsRef.get();

    if (snapshot.empty) {
      console.log('[WARNING] No prompts found in the database.');
      return;
    }

    console.log(`[INFO] Found ${snapshot.size} prompts in total\n`);

    // Prepare batch operations
    let batch = db.batch();
    let batchCount = 0;
    let totalUpdated = 0;
    let totalSkipped = 0;
    const BATCH_SIZE = 500; // Firestore batch limit

    // Process each prompt
    for (const doc of snapshot.docs) {
      const data = doc.data();

      // Check if prompt already has preferredModel field
      if (data.preferredModel !== undefined) {
        totalSkipped++;
        console.log(`[SKIP] Skipped: ${data.title} (already has preferredModel field)`);
        continue;
      }

      // Add preferredModel field with default Gemini configuration
      batch.update(doc.ref, {
        preferredModel: DEFAULT_PREFERRED_MODEL,
      });

      batchCount++;
      totalUpdated++;

      console.log(`[QUEUE] Queued: ${data.title} (ID: ${doc.id})`);
      console.log(`        → Setting to: Google Gemini - Gemini 2.5 Flash Image`);

      // Commit batch if it reaches the limit
      if (batchCount >= BATCH_SIZE) {
        await batch.commit();
        console.log(`\n[COMMIT] Committed batch of ${batchCount} updates\n`);
        batch = db.batch();
        batchCount = 0;
      }
    }

    // Commit remaining batch
    if (batchCount > 0) {
      await batch.commit();
      console.log(`\n[COMMIT] Committed final batch of ${batchCount} updates\n`);
    }

    // Summary
    console.log('\n================================================');
    console.log('[SUCCESS] Migration completed successfully!');
    console.log('================================================');
    console.log(`[INFO] Total prompts processed: ${snapshot.size}`);
    console.log(`[INFO] Prompts updated: ${totalUpdated}`);
    console.log(`[INFO] Prompts skipped: ${totalSkipped}`);
    console.log('================================================\n');

    // Additional information
    console.log('[IMPORTANT] Post-Migration Notes');
    console.log('================================================');
    console.log('✅ All prompts now have a preferredModel field');
    console.log('✅ Default model: Google Gemini - Gemini 2.5 Flash Image');
    console.log('');
    console.log('📝 Next Steps:');
    console.log('   1. Admins can now edit prompts to change the preferred model');
    console.log('   2. The mobile app will use this model for image generation');
    console.log('   3. If generation fails, it will fall back to app settings');
    console.log('   4. Force Default Model setting will override this field');
    console.log('');
    console.log('🔄 Image Generation Flow:');
    console.log('   1. Check if Force Default Model is enabled');
    console.log('      → If YES: Use only app settings default model');
    console.log('      → If NO: Continue to step 2');
    console.log('   2. Try prompt.preferredModel (Gemini 2.5 Flash)');
    console.log('   3. If fails → Try app settings default model');
    console.log('   4. If fails → Try fallback model sequence');
    console.log('================================================\n');

  } catch (error) {
    console.error('\n[ERROR] Migration failed:', error);
    throw error;
  }
}

// Main execution
const isDryRun = process.argv.includes('--dry-run');

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║   Prompts Preferred Model Migration Script                ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

if (isDryRun) {
  dryRunMigration()
    .then(() => {
      console.log('✅ Dry run completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
} else {
  console.log('⚠️  WARNING: This will modify your database!');
  console.log('💡 Run with --dry-run first to preview changes\n');
  
  migratePromptsPreferredModel()
    .then(() => {
      console.log('[SUCCESS] Migration script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('[ERROR] Migration script failed:', error);
      process.exit(1);
    });
}
