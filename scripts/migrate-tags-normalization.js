/**
 * Migration Script: Normalize existing tags in Firestore
 *
 * This script normalizes tag arrays to the same underscore-slug format now
 * used by the app for prompts and categories.
 *
 * Normalization rules:
 * - lowercase everything
 * - convert spaces and special characters to underscores
 * - collapse repeated underscores
 * - trim leading/trailing underscores
 * - remove duplicates after normalization
 *
 * Examples:
 *   "Xyz ABC aaa"       -> "xyz_abc_aaa"
 *   "Portrait & Sunset" -> "portrait_sunset"
 *   "#Book Self Portrait" -> "book_self_portrait"
 *
 * Usage:
 *   node scripts/migrate-tags-normalization.js
 *   node scripts/migrate-tags-normalization.js --dry-run
 *   node scripts/migrate-tags-normalization.js --prompts-only
 *   node scripts/migrate-tags-normalization.js --categories-only
 *
 * You can combine --dry-run with any --*-only flag.
 */

require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');

const BATCH_SIZE = 500;
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const promptsOnly = args.includes('--prompts-only');
const categoriesOnly = args.includes('--categories-only');
const hasOnlyFlag = promptsOnly || categoriesOnly;

const runPrompts = !hasOnlyFlag || promptsOnly;
const runCategories = !hasOnlyFlag || categoriesOnly;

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

function normalizeTag(tag) {
  return String(tag || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

function normalizeTags(tags) {
  const seen = new Set();

  return (Array.isArray(tags) ? tags : [])
    .map((tag) => normalizeTag(tag))
    .filter((tag) => {
      if (!tag || seen.has(tag)) {
        return false;
      }

      seen.add(tag);
      return true;
    });
}

function arraysEqual(left, right) {
  if (left.length !== right.length) {
    return false;
  }

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return false;
    }
  }

  return true;
}

async function migrateCollection({ key, collectionName, displayLabel, labelFn }) {
  console.log('\n' + '='.repeat(72));
  console.log(`  ${displayLabel}`);
  console.log('='.repeat(72));

  const snapshot = await db.collection(collectionName).get();

  if (snapshot.empty) {
    console.log(`[INFO] No documents found in ${collectionName}`);
    return {
      total: 0,
      withTags: 0,
      updated: 0,
      unchanged: 0,
      missing: 0,
      invalid: 0,
      samples: [],
    };
  }

  console.log(`[INFO] Found ${snapshot.size} documents in ${collectionName}\n`);

  let batch = db.batch();
  let batchCount = 0;

  const stats = {
    total: snapshot.size,
    withTags: 0,
    updated: 0,
    unchanged: 0,
    missing: 0,
    invalid: 0,
    samples: [],
  };

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const label = labelFn(data, doc.id);

    if (data.tags === undefined) {
      stats.missing += 1;
      continue;
    }

    if (!Array.isArray(data.tags)) {
      stats.invalid += 1;
      console.log(`[INVALID] ${label} (${doc.id})`);
      console.log(`          tags is not an array; skipping\n`);
      continue;
    }

    stats.withTags += 1;

    const originalTags = data.tags.map((tag) => String(tag));
    const normalizedTags = normalizeTags(originalTags);

    if (arraysEqual(originalTags, normalizedTags)) {
      stats.unchanged += 1;
      continue;
    }

    stats.updated += 1;

    if (stats.samples.length < 10) {
      stats.samples.push({
        id: doc.id,
        label,
        before: originalTags,
        after: normalizedTags,
      });
    }

    console.log(`${isDryRun ? '[PREVIEW]' : '[QUEUE]'} ${label} (${doc.id})`);
    console.log(`          before: ${JSON.stringify(originalTags)}`);
    console.log(`          after : ${JSON.stringify(normalizedTags)}\n`);

    if (!isDryRun) {
      batch.update(doc.ref, {
        tags: normalizedTags,
      });
      batchCount += 1;

      if (batchCount >= BATCH_SIZE) {
        await batch.commit();
        console.log(`[COMMIT] ${displayLabel}: committed ${batchCount} updates\n`);
        batch = db.batch();
        batchCount = 0;
      }
    }
  }

  if (!isDryRun && batchCount > 0) {
    await batch.commit();
    console.log(`[COMMIT] ${displayLabel}: committed final ${batchCount} updates\n`);
  }

  return stats;
}

function printSummary(displayLabel, stats) {
  console.log('\n' + '-'.repeat(72));
  console.log(`  Summary: ${displayLabel}`);
  console.log('-'.repeat(72));
  console.log(`  Total documents     : ${stats.total}`);
  console.log(`  Docs with tags      : ${stats.withTags}`);
  console.log(`  ${isDryRun ? 'Would normalize' : 'Normalized'}      : ${stats.updated}`);
  console.log(`  Already normalized  : ${stats.unchanged}`);
  console.log(`  Missing tags field  : ${stats.missing}`);
  console.log(`  Invalid tags field  : ${stats.invalid}`);

  if (stats.samples.length > 0) {
    console.log('\n  Sample changes:');
    stats.samples.forEach((sample, index) => {
      console.log(`  ${index + 1}. ${sample.label} (${sample.id})`);
      console.log(`     before: ${JSON.stringify(sample.before)}`);
      console.log(`     after : ${JSON.stringify(sample.after)}`);
    });
  }
}

async function main() {
  const collections = [
    {
      key: 'prompts',
      run: runPrompts,
      collectionName: 'prompt',
      displayLabel: 'Prompts Tags Normalization',
      labelFn: (data, id) => data.title || id,
    },
    {
      key: 'categories',
      run: runCategories,
      collectionName: 'categories',
      displayLabel: 'Categories Tags Normalization',
      labelFn: (data, id) => data.name || id,
    },
  ];

  const scope = collections.filter((item) => item.run).map((item) => item.key).join(', ');

  console.log('================================================================');
  console.log('  Tags Normalization Migration Script');
  console.log('================================================================');
  console.log(`  Mode       : ${isDryRun ? 'Dry Run (preview only)' : 'Live (writes enabled)'}`);
  console.log(`  Collections: ${scope}`);
  console.log('  Format     : lowercase + underscore slug tags');
  console.log('================================================================\n');

  if (!isDryRun) {
    console.log('[WARNING] This will update Firestore tag arrays.');
    console.log('[TIP] Run with --dry-run first to preview changes.\n');
  }

  const results = {};

  for (const collection of collections) {
    if (!collection.run) {
      continue;
    }

    results[collection.key] = await migrateCollection(collection);
  }

  console.log('\n' + '='.repeat(72));
  console.log('  FINAL SUMMARY');
  console.log('='.repeat(72));

  collections.forEach((collection) => {
    if (!collection.run) {
      return;
    }

    printSummary(collection.displayLabel, results[collection.key]);
  });

  console.log('\n' + '='.repeat(72));
  if (isDryRun) {
    console.log('  Dry run complete. No Firestore changes were made.');
    console.log('  Remove --dry-run to apply the normalization.');
  } else {
    console.log('  Migration complete. Existing tags are now normalized.');
  }
  console.log('='.repeat(72) + '\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n[ERROR] Migration failed:', error);
    process.exit(1);
  });
