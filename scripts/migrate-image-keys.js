/**
 * Migration Script: Add `image` map field to all image-bearing collections
 *
 * ─── COLLECTIONS COVERED ──────────────────────────────────────────────────────
 *
 *   Collection        Source field   New field
 *   ──────────────    ────────────   ──────────────────────────────────────────
 *   prompt            url            image { isS3, key, url }
 *   categories        iconImage      image { isS3, key, url }
 *   users             photoURL       image { isS3, key, url }
 *   album             url            image { isS3, key, url }
 *   user_generations  imageUrl       image { isS3, key, url }
 *
 * ─── NEW FIELD STRUCTURE ──────────────────────────────────────────────────────
 *
 *   image: {
 *     isS3: boolean   // true if source URL was from the S3 bucket
 *     key:  string    // S3 object key (e.g. "prompts/abc.jpg") — "" if not S3
 *     url:  string    // final display URL:
 *                     //   isS3=true  → CloudFront CDN URL
 *                     //   isS3=false → original URL preserved as-is
 *   }
 *
 * ─── SCENARIOS ────────────────────────────────────────────────────────────────
 *
 *   [STANDARD]     S3 URL detected
 *     source : "https://nano-banana-ai-images.s3.ap-south-1.amazonaws.com/prompts/abc.jpg"
 *     image  → { isS3: true, key: "prompts/abc.jpg",
 *                url: "https://d2qpjqxyfvas5m.cloudfront.net/prompts/abc.jpg" }
 *
 *   [NON_STANDARD] External/social/CDN URL (Google, Pexels, CloudinaryBanana, etc.)
 *     source : "https://lh3.googleusercontent.com/..."
 *     image  → { isS3: false, key: "", url: "https://lh3.googleusercontent.com/..." }
 *
 *   [EMPTY]        No URL set / null / undefined
 *     source : "" / null
 *     image  → { isS3: false, key: "", url: "" }
 *
 *   [SKIP]         `image` field already exists — document is not touched.
 *
 * ─── NOTES ────────────────────────────────────────────────────────────────────
 *
 *   • Old source fields are NOT removed (backward compatible).
 *   • Subcategories are NOT touched (no image field on them).
 *   • users.photoURL will mostly be NON_STANDARD (Google/social auth URLs).
 *   • user_generations with generationStatus='failed' often have empty imageUrl.
 *   • Safe to re-run — already-migrated documents are skipped (idempotent).
 *
 * ─── USAGE ────────────────────────────────────────────────────────────────────
 *
 *   node scripts/migrate-image-keys.js                    (all collections)
 *   node scripts/migrate-image-keys.js --dry-run          (preview only)
 *   node scripts/migrate-image-keys.js --prompts-only
 *   node scripts/migrate-image-keys.js --categories-only
 *   node scripts/migrate-image-keys.js --users-only
 *   node scripts/migrate-image-keys.js --album-only
 *   node scripts/migrate-image-keys.js --generations-only
 *   (combine any --*-only flag with --dry-run)
 */

const admin  = require('firebase-admin');
const dotenv = require('dotenv');

// ─── Load env ─────────────────────────────────────────────────────────────────
dotenv.config({ path: '.env.local' });

// ─── Constants ────────────────────────────────────────────────────────────────
/** Old S3 base URL — used only to DETECT which documents have S3 images. */
const S3_BASE_URL  = 'https://nano-banana-ai-images.s3.ap-south-1.amazonaws.com';

/** New CloudFront CDN base URL — used to BUILD the new display URL for S3 images. */
const CDN_BASE_URL = 'https://d2qpjqxyfvas5m.cloudfront.net';

/** Firestore maximum operations per batch commit. */
const BATCH_SIZE   = 500;

// ─── Firebase Admin Init ──────────────────────────────────────────────────────
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId:   process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey:  process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
    console.log('[SUCCESS] Firebase Admin initialized\n');
  } catch (err) {
    console.error('[ERROR] Firebase Admin initialization failed:', err.message);
    process.exit(1);
  }
}

const db = admin.firestore();

// ─── CLI Flags ────────────────────────────────────────────────────────────────
const args            = process.argv.slice(2);
const isDryRun        = args.includes('--dry-run');
const promptsOnly     = args.includes('--prompts-only');
const categoriesOnly  = args.includes('--categories-only');
const usersOnly       = args.includes('--users-only');
const albumOnly       = args.includes('--album-only');
const generationsOnly = args.includes('--generations-only');

// If ANY --*-only flag is set, run only those.
// If NO --*-only flag is set, run everything.
const hasOnlyFlag = promptsOnly || categoriesOnly || usersOnly || albumOnly || generationsOnly;

const runPrompts     = !hasOnlyFlag || promptsOnly;
const runCategories  = !hasOnlyFlag || categoriesOnly;
const runUsers       = !hasOnlyFlag || usersOnly;
const runAlbum       = !hasOnlyFlag || albumOnly;
const runGenerations = !hasOnlyFlag || generationsOnly;

// ─── Core Helper: Build the `image` Map ───────────────────────────────────────
/**
 * Given a raw URL string from Firestore, returns the `image` map object that
 * will be written to Firestore, plus a `case` label string for logging.
 *
 * @param {string | null | undefined} rawUrl
 * @returns {{ map: { isS3: boolean, key: string, url: string }, case: string }}
 */
function buildImageMap(rawUrl) {
  // ── CASE: EMPTY ──────────────────────────────────────────────────────────────
  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    return {
      map:  { isS3: false, key: '', url: '' },
      case: 'EMPTY',
    };
  }

  const url = rawUrl.trim();

  // ── CASE: STANDARD S3 URL ────────────────────────────────────────────────────
  if (url.startsWith(S3_BASE_URL)) {
    let key = url.slice(S3_BASE_URL.length);
    if (key.startsWith('/')) key = key.slice(1);

    const cdnUrl = `${CDN_BASE_URL}/${key}`;

    return {
      map:  { isS3: true, key, url: cdnUrl },
      case: 'STANDARD',
    };
  }

  // ── CASE: NON_STANDARD ───────────────────────────────────────────────────────
  return {
    map:  { isS3: false, key: '', url },
    case: 'NON_STANDARD',
  };
}

// ─── Generic Collection Migrator ─────────────────────────────────────────────
/**
 * Migrates all documents in a collection by reading `sourceField` and writing
 * a new `image` map field to each document.
 *
 * @param {object} config
 * @param {string} config.collectionName  Firestore collection name
 * @param {string} config.sourceField     Field name holding the existing URL
 * @param {string} config.displayLabel    Human-readable label for log headers
 * @param {(data: object, id: string) => string} config.labelFn
 *          Function that returns a readable label for each document (used in logs)
 */
async function migrateCollection({ collectionName, sourceField, displayLabel, labelFn }) {
  const pad = 54;
  console.log('\n╔' + '═'.repeat(pad) + '╗');
  console.log(`║  MIGRATING: ${displayLabel.padEnd(pad - 14)}║`);
  console.log('╚' + '═'.repeat(pad) + '╝');
  console.log(`  Collection  : ${collectionName}`);
  console.log(`  Source field: ${sourceField}`);
  console.log(`  New field   : image  { isS3: bool, key: string, url: string }\n`);

  const snapshot = await db.collection(collectionName).get();

  if (snapshot.empty) {
    console.log(`[WARNING] No documents found in \`${collectionName}\`.`);
    return { total: 0, updated: 0, skipped: 0, nonStandard: 0, empty: 0, nonStdLog: [] };
  }

  console.log(`[INFO] Found ${snapshot.size} documents\n`);

  let batch    = db.batch();
  let batchOps = 0;

  let totalUpdated = 0;
  let totalSkipped = 0;
  let totalNonStd  = 0;
  let totalEmpty   = 0;
  const nonStdLog  = [];

  for (const docSnap of snapshot.docs) {
    const data     = docSnap.data();
    const docLabel = labelFn(data, docSnap.id);

    // ── Idempotency: skip if already migrated ────────────────────────────────
    if (data.image !== undefined) {
      totalSkipped++;
      console.log(`  [SKIP]         ${docLabel}`);
      console.log(`                 image field already exists — skipping`);
      continue;
    }

    const rawUrl              = data[sourceField];
    const { map, case: urlCase } = buildImageMap(rawUrl);

    // ── Per-document logging ─────────────────────────────────────────────────
    if (urlCase === 'STANDARD') {
      console.log(`  [STANDARD]     ${docLabel}`);
      console.log(`                 ${sourceField}: ${rawUrl}`);
      console.log(`                 image.key : ${map.key}`);
      console.log(`                 image.url : ${map.url}`);
    } else if (urlCase === 'EMPTY') {
      totalEmpty++;
      console.log(`  [EMPTY]        ${docLabel}`);
      console.log(`                 ${sourceField} is empty/null → image: { isS3:false, key:"", url:"" }`);
    } else {
      // NON_STANDARD
      totalNonStd++;
      nonStdLog.push({ id: docSnap.id, label: docLabel, rawUrl });
      console.log(`  [NON_STANDARD] ${docLabel}`);
      console.log(`                 ${sourceField}: ${rawUrl}`);
      console.log(`                 image.isS3 : false  (not our S3 bucket)`);
      console.log(`                 image.key  : ""`);
      console.log(`                 image.url  : "${rawUrl}"  (original preserved)`);
    }

    // ── Queue Firestore write (dry-run skips actual writes) ──────────────────
    if (!isDryRun) {
      batch.update(docSnap.ref, { image: map });
      batchOps++;

      if (batchOps >= BATCH_SIZE) {
        await batch.commit();
        console.log(`\n  [COMMIT] Committed batch of ${batchOps} writes\n`);
        batch    = db.batch();
        batchOps = 0;
      }
    }

    totalUpdated++;
  }

  // ── Commit any remaining ops ─────────────────────────────────────────────
  if (!isDryRun && batchOps > 0) {
    await batch.commit();
    console.log(`\n  [COMMIT] Committed final batch of ${batchOps} writes\n`);
  }

  return {
    total:       snapshot.size,
    updated:     totalUpdated,
    skipped:     totalSkipped,
    nonStandard: totalNonStd,
    empty:       totalEmpty,
    nonStdLog,
  };
}

// ─── Summary Printer ─────────────────────────────────────────────────────────
function printSummary(displayLabel, stats) {
  const verb = isDryRun ? 'Would update ' : 'Updated      ';
  console.log(`\n${'═'.repeat(64)}`);
  console.log(`  ${displayLabel}`);
  console.log(`${'═'.repeat(64)}`);
  console.log(`  Total documents   : ${stats.total}`);
  console.log(`  ${verb}       : ${stats.updated}`);
  console.log(`  Skipped (exists)  : ${stats.skipped}`);
  console.log(`  Empty URL docs    : ${stats.empty}`);
  console.log(`  Non-standard URLs : ${stats.nonStandard}`);

  if (stats.nonStdLog && stats.nonStdLog.length > 0) {
    console.log(`\n  ⚠️  Non-standard URLs — preserved as-is, manual review recommended:`);
    for (const entry of stats.nonStdLog) {
      console.log(`      Doc ID : ${entry.id}`);
      console.log(`      Label  : ${entry.label}`);
      console.log(`      URL    : ${entry.rawUrl}`);
      console.log('');
    }
  }

  console.log(`${'═'.repeat(64)}`);
}

// ─── Collection Configs ───────────────────────────────────────────────────────
const COLLECTIONS = [
  {
    key:            'prompts',
    run:            runPrompts,
    collectionName: 'prompt',
    sourceField:    'url',
    displayLabel:   'prompt  (prompt.url → image)',
    labelFn:        (d, id) => d.title || id,
  },
  {
    key:            'categories',
    run:            runCategories,
    collectionName: 'categories',
    sourceField:    'iconImage',
    displayLabel:   'categories  (iconImage → image)',
    labelFn:        (d, id) => d.name || id,
  },
  {
    key:            'users',
    run:            runUsers,
    collectionName: 'users',
    sourceField:    'photoURL',
    displayLabel:   'users  (photoURL → image)',
    labelFn:        (d, id) => `${d.name || 'Unnamed'}  <${d.email || id}>`,
  },
  {
    key:            'album',
    run:            runAlbum,
    collectionName: 'album',
    sourceField:    'url',
    displayLabel:   'album  (url → image)',
    labelFn:        (d, id) => d.name || id,
  },
  {
    key:            'generations',
    run:            runGenerations,
    collectionName: 'user_generations',
    sourceField:    'imageUrl',
    displayLabel:   'user_generations  (imageUrl → image)',
    // Show userId + first 50 chars of promptText as the label
    labelFn:        (d, id) => {
      const text = d.promptText ? d.promptText.slice(0, 50).replace(/\n/g, ' ') : '(no prompt text)';
      return `[${d.userId || '?'}] "${text}"`;
    },
  },
];

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const scopeList = COLLECTIONS.filter(c => c.run).map(c => c.key).join(', ');

  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║          Image Map Migration Script                       ║');
  console.log('╠════════════════════════════════════════════════════════════╣');
  console.log('║  Collections:                                             ║');
  console.log('║    prompt          → url        → image { isS3, key, url}║');
  console.log('║    categories      → iconImage  → image { isS3, key, url}║');
  console.log('║    users           → photoURL   → image { isS3, key, url}║');
  console.log('║    album           → url        → image { isS3, key, url}║');
  console.log('║    user_generations→ imageUrl   → image { isS3, key, url}║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  if (isDryRun) {
    console.log('\n🔍  DRY RUN MODE — Zero database changes will be made.\n');
  } else {
    console.log('\n⚠️   LIVE MODE — Writes WILL be committed to Firestore.');
    console.log('    Tip: Run with --dry-run first to preview.\n');
  }

  console.log(`  S3 Detection URL : ${S3_BASE_URL}`);
  console.log(`  CDN Base URL     : ${CDN_BASE_URL}`);
  console.log(`  Mode             : ${isDryRun ? 'Dry Run (preview only)' : 'Live'}`);
  console.log(`  Running          : ${scopeList}`);

  const results = {};

  try {
    for (const config of COLLECTIONS) {
      if (!config.run) continue;
      results[config.key] = await migrateCollection(config);
    }

    // ── Print all summaries ──────────────────────────────────────────────────
    console.log('\n\n' + '═'.repeat(64));
    console.log('  FINAL SUMMARY');
    console.log('═'.repeat(64));

    for (const config of COLLECTIONS) {
      if (!config.run) continue;
      printSummary(config.displayLabel, results[config.key]);
    }

    // ── Final banner ─────────────────────────────────────────────────────────
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    if (isDryRun) {
      console.log('║  ✅  DRY RUN COMPLETE — zero changes made                 ║');
      console.log('║     Remove --dry-run to apply changes.                    ║');
    } else {
      console.log('║  ✅  MIGRATION COMPLETE                                   ║');
    }
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // ── Post-migration guide (live run only) ─────────────────────────────────
    if (!isDryRun) {
      console.log('📝 Next Steps:');
      console.log('');
      console.log('   1. Verify docs in Firestore console.');
      console.log('      Each document should have: image: { isS3, key, url }');
      console.log('');
      console.log('   2. Update TypeScript types (add to each interface):');
      console.log('      image?: { isS3: boolean; key: string; url: string }');
      console.log('      → lib/types/prompt.types.ts  (Prompt, CreatePromptInput, UpdatePromptInput)');
      console.log('      → lib/types/category.types.ts  (Category, CreateCategoryInput, UpdateCategoryInput)');
      console.log('      → lib/types/user.types.ts  (User, CreateUserInput, UpdateUserInput)');
      console.log('      → lib/types/album.types.ts  (AlbumImage, CreateAlbumImageInput)');
      console.log('      → lib/types/user-generation.types.ts  (UserGeneration, CreateUserGenerationInput)');
      console.log('');
      console.log('   3. Display pattern:');
      console.log('      const src = doc.image?.url || doc.url;              // prompt / album');
      console.log('      const src = doc.image?.url || doc.iconImage;        // category');
      console.log('      const src = doc.image?.url || doc.photoURL;         // user');
      console.log('      const src = doc.image?.url || doc.imageUrl;         // user_generation');
      console.log('');
      console.log('   4. Review [NON_STANDARD] URLs logged above.');
      console.log('      users.photoURL will mostly be Google/social auth — this is expected.');
      console.log('');
      console.log('   5. Old source fields are still in Firestore — remove later via');
      console.log('      a cleanup script once the codebase reads image.url everywhere.\n');
    }

  } catch (err) {
    console.error('\n[ERROR] Migration failed:', err);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[ERROR] Unexpected error:', err);
    process.exit(1);
  });
