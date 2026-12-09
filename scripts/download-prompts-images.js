/**
 * Script: Download images for all active (non-deleted) prompts
 *
 * Queries the `prompt` collection where isDeleted != true and downloads
 * each prompt's image from the CDN, saving them to a local directory.
 *
 * ─── USAGE ──────────────────────────────────────────────────────────────────────
 *
 *   node scripts/download-prompts-images.js                           (download all)
 *   node scripts/download-prompts-images.js --dry-run                 (preview only)
 *   node scripts/download-prompts-images.js --dir ./my-images         (custom output dir)
 *   node scripts/download-prompts-images.js --parallel 5             (5 concurrent downloads)
 *
 * ─── OUTPUT ─────────────────────────────────────────────────────────────────────
 *
 *   ./downloads/prompts-images/          default output directory
 *     {sanitized_title}_{prompt_id}.jpg
 *     download-report.json               summary of all downloads
 */

const admin  = require('firebase-admin');
const dotenv = require('dotenv');
const fs   = require('fs');
const path = require('path');
const https = require('https');
const http  = require('http');

dotenv.config({ path: '.env.local' });

const CDN_BASE_URL = 'https://d2qpjqxyfvas5m.cloudfront.net';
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
const args          = process.argv.slice(2);
const isDryRun      = args.includes('--dry-run');
const dryRunIndex   = args.indexOf('--dry-run');
const dirIndex      = args.indexOf('--dir');
const outputDir     = dirIndex !== -1 && args[dirIndex + 1] ? args[dirIndex + 1] : './downloads/prompts-images';
const parallelIndex = args.indexOf('--parallel');
const concurrency   = parallelIndex !== -1 && args[parallelIndex + 1] ? parseInt(args[parallelIndex + 1], 10) : 3;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function sanitizeFilename(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 60);
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    const transport = url.startsWith('https') ? https : http;

    transport.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        file.close();
        fs.unlinkSync(destPath);
        return downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
      }

      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(destPath);
        return reject(new Error(`HTTP ${response.statusCode} for ${url}`));
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      file.close();
      if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
      reject(err);
    });
  });
}

function getImageExtension(url) {
  const match = url.match(/\.(jpe?g|png|gif|webp|avif|svg)(\?|$)/i);
  if (match) {
    const ext = match[1].toLowerCase();
    return ext === 'jpeg' ? 'jpg' : ext;
  }
  return 'jpg';
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const pad = 60;
  console.log('\n╔' + '═'.repeat(pad) + '╗');
  console.log('║  Download Prompt Images Script' + ' '.repeat(pad - 32) + '║');
  console.log('╚' + '═'.repeat(pad) + '╝');

  if (isDryRun) {
    console.log('\n🔍  DRY RUN MODE — No files will be downloaded.\n');
  } else {
    console.log(`\n📂  Output directory: ${outputDir}`);
  }

  console.log(`🔗  CDN Base URL: ${CDN_BASE_URL}`);
  console.log(`⚡  Concurrency : ${concurrency}\n`);

  // ── Query prompts where isDeleted != true ──────────────────────────────────
  console.log('[INFO] Querying prompts where isDeleted != true...\n');

  const snapshot = await db.collection('prompt')
    .where('isDeleted', '==', false)
    .get();

  if (snapshot.empty) {
    console.log('[WARN] No active prompts found.');
    return;
  }

  console.log(`[INFO] Found ${snapshot.size} active prompt(s)\n`);

  // ── Collect prompts with images ────────────────────────────────────────────
  const toDownload = [];

  for (const docSnap of snapshot.docs) {
    const data      = docSnap.data();
    const promptId  = docSnap.id;
    const title     = data.title || promptId;
    const image     = data.image;

    if (!image || !image.url) {
      console.log(`  [SKIP]  ${title}`);
      console.log(`          No image field or image.url — skipping`);
      continue;
    }

    const ext      = getImageExtension(image.key || image.url);
    const safeName = sanitizeFilename(title);
    const filename = `${safeName}_${promptId}.${ext}`;
    const filePath = path.resolve(outputDir, filename);

    toDownload.push({
      promptId,
      title,
      imageUrl: image.url,
      filename,
      filePath,
      imageKey: image.key || '',
    });

    console.log(`  [QUEUE] ${title}`);
    console.log(`          url  : ${image.url}`);
    console.log(`          file : ${filename}`);
  }

  if (toDownload.length === 0) {
    console.log('\n[INFO] No prompts with images to download.');
    return;
  }

  console.log(`\n[INFO] Total images to download: ${toDownload.length}`);

  if (isDryRun) {
    console.log('\n🔍  DRY RUN COMPLETE — No files downloaded.');
    console.log(`     Would download ${toDownload.length} image(s) to: ${outputDir}\n`);
    return;
  }

  // ── Ensure output directory ────────────────────────────────────────────────
  fs.mkdirSync(outputDir, { recursive: true });

  // ── Download with concurrency control ──────────────────────────────────────
  console.log(`\n{'─'.repeat(60)}`);
  console.log('  Downloading images...');
  console.log('─'.repeat(60));

  const results   = { success: [], failed: [] };
  const queue     = [...toDownload];
  let activeCount = 0;
  let completed   = 0;
  const total     = queue.length;

  async function processNext() {
    if (queue.length === 0) return;

    const item = queue.shift();
    activeCount++;

    try {
      console.log(`  [DL]     (${completed + 1}/${total}) ${item.title}`);
      await downloadFile(item.imageUrl, item.filePath);
      const stats = fs.statSync(item.filePath);
      const sizeKB = (stats.size / 1024).toFixed(1);
      console.log(`  [OK]     ${item.filename}  (${sizeKB} KB)`);
      results.success.push({ ...item, sizeKB });
    } catch (err) {
      console.log(`  [FAIL]   ${item.title} — ${err.message}`);
      results.failed.push({ ...item, error: err.message });
    } finally {
      completed++;
      activeCount--;
      await processNext();
    }
  }

  // Start initial batch
  const initialBatch = Math.min(concurrency, queue.length);
  const workers = [];
  for (let i = 0; i < initialBatch; i++) {
    workers.push(processNext());
  }
  await Promise.all(workers);

  // ── Generate report ─────────────────────────────────────────────────────────
  const report = {
    timestamp: new Date().toISOString(),
    outputDir,
    total,
    successCount: results.success.length,
    failedCount: results.failed.length,
    successes: results.success.map(r => ({
      promptId: r.promptId,
      title: r.title,
      filename: r.filename,
      sizeKB: r.sizeKB,
      url: r.imageUrl,
    })),
    failures: results.failed.map(r => ({
      promptId: r.promptId,
      title: r.title,
      error: r.error,
      url: r.imageUrl,
    })),
  };

  const reportPath = path.resolve(outputDir, 'download-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n📄  Report saved: ${reportPath}`);

  // ── Summary ─────────────────────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(60));
  console.log('  DOWNLOAD SUMMARY');
  console.log('═'.repeat(60));
  console.log(`  Total prompts with images : ${total}`);
  console.log(`  Successfully downloaded   : ${results.success.length}`);
  console.log(`  Failed                    : ${results.failed.length}`);
  console.log(`  Output directory          : ${outputDir}`);

  if (results.failed.length > 0) {
    console.log(`\n  ❌  Failed downloads:`);
    for (const f of results.failed) {
      console.log(`      - ${f.title} (${f.promptId}): ${f.error}`);
    }
  }

  console.log('\n╔' + '═'.repeat(60) + '╗');
  if (results.failed.length === 0) {
    console.log('║  ✅  ALL IMAGES DOWNLOADED SUCCESSFULLY' + ' '.repeat(19) + '║');
  } else {
    console.log('║  ⚠️  DOWNLOAD COMPLETE WITH ERRORS' + ' '.repeat(22) + '║');
  }
  console.log('╚' + '═'.repeat(60) + '╝\n');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[ERROR] Script failed:', err);
    process.exit(1);
  });
