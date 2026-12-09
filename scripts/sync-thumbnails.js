const { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const ORIGINAL_BUCKET = process.env.AWS_S3_BUCKET_NAME;
const THUMBNAIL_BUCKET = process.env.AWS_S3_THUMBNAIL_BUCKET_NAME;

// Recursive compression constants
const TARGET_SIZE_KB = 100;
const INITIAL_QUALITY = 85;
const QUALITY_STEP_DOWN = 10;
const MIN_QUALITY_FLOOR = 60; // Increased from 10 to prevent desaturation/color loss

// Dimension reduction constants
const ENABLE_DIMENSION_REDUCTION = true;
const MAX_DIMENSION = 720;

// NEW: Master Switches
const ENABLE_RECURSIVE_COMPRESSION = false; // Set to false to only compress once at INITIAL_QUALITY
const SKIP_IF_LARGER_THAN_ORIGINAL = false;  // Set to true to use original file if processed is larger

// NEW: Specific Key Overrides (Use this to test a single image)
const ONLY_SYNC_SPECIFIC_KEY = false; 
// const SPECIFIC_KEY_NAME = 'prompts/1781759034766-image-1781758948388-15d6c9e5.png';
// const SPECIFIC_KEY_NAME = 'prompts/1781757881947-image-1781757829539-ba105b08.jpg';
// const SPECIFIC_KEY_NAME = 'prompts/1781758671111-image-1781758015872-c5426445.jpg';
// const SPECIFIC_KEY_NAME = 'prompts/1781759395860-image-1781759282459-3076add5.jpg';
// const SPECIFIC_KEY_NAME = 'prompts/1781757666898-image-1781757453789-e9b65d79__1_.jpg';

// Folder filtering - Add folder names here to only sync specific folders (e.g., ['album/', 'users/'])
// Leave empty [] to sync EVERYTHING in the bucket
const FOLDERS_TO_SYNC = [
  'album/', 
  'banner-images/', 
  'categories/', 
  'generated-images/', 
  // 'prompts/', 
  'test-images/', 
  'users/'
]; 


const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Report variables
let startTime = Date.now();
let reportFilePath = '';
const stats = {
  totalFound: 0,
  successful: 0,
  failed: 0,
  skipped: 0,
  totalOriginalBytes: 0,
  totalCompressedBytes: 0,
  fileDetails: []
};

// Utilities
async function streamToBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function getFileExtension(filename) {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}

function formatBytes(bytes) {
  if (bytes === 0) return '0.00 KB';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function checkExists(bucket, key) {
  try {
    await s3Client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (error) {
    if (error.name === 'NotFound') {
      return false;
    }
    throw error;
  }
}

function updateReportFile(status = 'In Progress') {
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  const overallReduction = stats.totalOriginalBytes > 0 
    ? ((1 - (stats.totalCompressedBytes / stats.totalOriginalBytes)) * 100).toFixed(2) 
    : '0.00';

  let markdown = `# Image Migration & Compression Report\n`;
  markdown += `Generated: ${new Date().toLocaleString()}\n\n`;
  markdown += `## Status: ${status}\n\n`;
  markdown += `- Progress: ${stats.successful + stats.skipped + stats.failed} / ${stats.totalFound} images\n`;
  markdown += `- Elapsed: ${elapsed}s\n\n`;
  markdown += `## Summary\n\n`;
  markdown += `- Successful: ${stats.successful}\n`;
  markdown += `- Skipped (Exists): ${stats.skipped}\n`;
  markdown += `- Failed: ${stats.failed}\n`;
  markdown += `- Total original size: ${formatBytes(stats.totalOriginalBytes)}\n`;
  markdown += `- Total compressed size: ${formatBytes(stats.totalCompressedBytes)}\n`;
  markdown += `- Overall reduction: ${overallReduction}%\n\n\n`;
  markdown += `## File Details\n\n`;

  for (const detail of stats.fileDetails) {
    markdown += `### ${detail.key}\n`;
    if (detail.status === 'Skipped') {
      markdown += `- Status: Skipped (Already exists in thumbnail bucket)\n\n`;
    } else if (detail.status === 'Failed') {
      markdown += `- Status: Failed (${detail.error})\n\n`;
    } else {
      markdown += `- Input: ${formatBytes(detail.originalSize)}\n`;
      markdown += `- Output: ${formatBytes(detail.compressedSize)}\n`;
      markdown += `- Compression: ${detail.reduction}%\n`;
      if (detail.iterations && detail.iterations > 1) {
        markdown += `- Iterations: ${detail.iterations} | Quality: ${detail.qualitySteps.join(' → ')} → ${detail.finalQuality}\n`;
      }
      markdown += `\n`;
    }
  }

  fs.writeFileSync(reportFilePath, markdown, 'utf8');
}

async function processImage(key) {
  console.log(`Processing: ${key}`);
  
  const ext = getFileExtension(key);
  if (ext === 'svg' || !['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
    console.log(`Skipping non-supported image: ${key}`);
    return;
  }

  const existsInThumbnail = await checkExists(THUMBNAIL_BUCKET, key);
  // If targeting a specific key, we bypass the "already exists" check so we can re-process it
  if (existsInThumbnail && !(ONLY_SYNC_SPECIFIC_KEY && key === SPECIFIC_KEY_NAME)) {
    console.log(`Skipping (already exists): ${key}`);
    stats.skipped++;
    stats.fileDetails.push({ key, status: 'Skipped' });
    updateReportFile();
    return;
  }

  try {
    // 1. Download
    const getCommand = new GetObjectCommand({
      Bucket: ORIGINAL_BUCKET,
      Key: key,
    });
    const { Body, ContentType, ContentLength } = await s3Client.send(getCommand);
    const originalBuffer = await streamToBuffer(Body);
    const originalSize = originalBuffer.length;

    // 2. Resize and format (Recursive)
    let currentQuality = INITIAL_QUALITY;
    let resizedBuffer;
    let compressedSize = 0;
    let iterations = 0;

    // Dimension reduction logic
    const metadata = await sharp(originalBuffer).metadata();
    const { width, height } = metadata;
    let resizeOptions = {};
    
    if (ENABLE_DIMENSION_REDUCTION && (width > MAX_DIMENSION || height > MAX_DIMENSION)) {
      const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      resizeOptions = {
        width: Math.round(width * ratio),
        height: Math.round(height * ratio)
      };
    }

    const qualitySteps = [];

    while (true) {
      iterations++;
      qualitySteps.push(currentQuality);
      let sharpInstance = sharp(originalBuffer).withMetadata(); // Preserve ICC color profiles
      
      if (ENABLE_DIMENSION_REDUCTION && Object.keys(resizeOptions).length > 0) {
        sharpInstance = sharpInstance.resize(resizeOptions.width, resizeOptions.height, {
          fit: 'inside',
          withoutEnlargement: true
        });
      }

      if (ext === 'png') {
        sharpInstance = sharpInstance.png({ quality: currentQuality, compressionLevel: 9 });
      } else if (ext === 'webp') {
        sharpInstance = sharpInstance.webp({ quality: currentQuality });
      } else if (ext === 'gif') {
        sharpInstance = sharpInstance.gif();
      } else {
        sharpInstance = sharpInstance.jpeg({ quality: currentQuality, progressive: true, chromaSubsampling: '4:4:4' });
      }

      resizedBuffer = await sharpInstance.toBuffer();
      compressedSize = resizedBuffer.length;

      // Check if we need to loop again
      const canReduceMore = (currentQuality - QUALITY_STEP_DOWN) >= MIN_QUALITY_FLOOR;
      const isStillTooBig = compressedSize > TARGET_SIZE_KB * 1024;

      if (ENABLE_RECURSIVE_COMPRESSION && ext !== 'gif' && isStillTooBig && canReduceMore) {
        console.log(`Re-compressing ${key}: ${(compressedSize / 1024).toFixed(2)} KB → quality ${qualitySteps.join(' → ')} → ${currentQuality - QUALITY_STEP_DOWN}`);
        
        // Safety: Ensure quality actually drops to avoid infinite loops
        const nextQuality = currentQuality - Math.max(1, QUALITY_STEP_DOWN);
        currentQuality = nextQuality;
      } else {
        break;
      }
    }

    // 3. Upload
    // Final sanity check: if processed image is larger than original, use original
    let finalBuffer = resizedBuffer;
    let finalSize = compressedSize;
    let usedOriginal = false;

    if (SKIP_IF_LARGER_THAN_ORIGINAL && compressedSize > originalSize) {
      console.log(`Note: Processed ${key} was larger than original (${formatBytes(compressedSize)} > ${formatBytes(originalSize)}). Using original.`);
      finalBuffer = originalBuffer;
      finalSize = originalSize;
      usedOriginal = true;
    }

    const putCommand = new PutObjectCommand({
      Bucket: THUMBNAIL_BUCKET,
      Key: key,
      Body: finalBuffer,
      ContentType: ContentType,
    });
    await s3Client.send(putCommand);

    // Update stats
    stats.successful++;
    stats.totalOriginalBytes += originalSize;
    stats.totalCompressedBytes += finalSize;
    
    const reduction = ((1 - (finalSize / originalSize)) * 100).toFixed(2);
    
    stats.fileDetails.push({
      key,
      status: usedOriginal ? 'Used Original' : 'Success',
      originalSize,
      compressedSize: finalSize,
      reduction,
      iterations: usedOriginal ? 1 : iterations,
      qualitySteps: usedOriginal ? ['Original'] : qualitySteps,
      finalQuality: usedOriginal ? 'Original' : currentQuality
    });

    console.log(`Successfully synced: ${key} (Reduction: ${reduction}%)`);
    updateReportFile();

  } catch (error) {
    console.error(`Error processing ${key}:`, error);
    stats.failed++;
    stats.fileDetails.push({ key, status: 'Failed', error: error.message });
    updateReportFile();
  }
}

async function runMigration() {
  if (!ORIGINAL_BUCKET || !THUMBNAIL_BUCKET) {
    console.error('Missing S3 Bucket configuration in .env');
    process.exit(1);
  }

  // Create report directory if it doesn't exist
  const reportDir = path.resolve(__dirname, '../reports');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }

  // Set report file path
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
  reportFilePath = path.join(reportDir, `thumbnail-sync-report-${dateStr}T${timeStr}.md`);

  console.log(`Starting thumbnail sync from ${ORIGINAL_BUCKET} to ${THUMBNAIL_BUCKET}...`);
  console.log(`Live report will be saved to: ${reportFilePath}`);
  
  // Specific Key Mode
  if (ONLY_SYNC_SPECIFIC_KEY && SPECIFIC_KEY_NAME) {
    console.log(`Targeting specific key: ${SPECIFIC_KEY_NAME}`);
    stats.totalFound = 1;
    updateReportFile('In Progress');
    await processImage(SPECIFIC_KEY_NAME);
    updateReportFile('Completed');
    console.log(`Migration completed for specific key: ${SPECIFIC_KEY_NAME}`);
    return;
  }

  // First pass: just count total objects to set totalFound correctly
  console.log('Counting total objects...');
  const prefixes = FOLDERS_TO_SYNC.length > 0 ? FOLDERS_TO_SYNC : [undefined];
  
  for (const prefix of prefixes) {
    let countTruncated = true;
    let countToken = undefined;
    while (countTruncated) {
      const listCommand = new ListObjectsV2Command({ 
        Bucket: ORIGINAL_BUCKET, 
        ContinuationToken: countToken,
        Prefix: prefix
      });
      const response = await s3Client.send(listCommand);
      const objects = response.Contents || [];
      for (const obj of objects) {
        if (!obj.Key.endsWith('/')) stats.totalFound++;
      }
      countTruncated = response.IsTruncated;
      countToken = response.NextContinuationToken;
    }
  }
  
  // Create initial report
  updateReportFile('In Progress');

  // Second pass: actual processing
  for (const prefix of prefixes) {
    if (prefix) console.log(`--- Syncing folder: ${prefix} ---`);
    let isTruncated = true;
    let continuationToken = undefined;

    while (isTruncated) {
      const listCommand = new ListObjectsV2Command({
        Bucket: ORIGINAL_BUCKET,
        ContinuationToken: continuationToken,
        Prefix: prefix
      });

      try {
        const response = await s3Client.send(listCommand);
        const objects = response.Contents || [];

        for (const obj of objects) {
          if (obj.Key.endsWith('/')) continue;
          await processImage(obj.Key);
        }

        isTruncated = response.IsTruncated;
        continuationToken = response.NextContinuationToken;
      } catch (error) {
        console.error('Error listing objects:', error);
        updateReportFile('Failed to list objects');
        break;
      }
    }
  }

  console.log(`Migration completed. Report saved to ${reportFilePath}`);
  updateReportFile('Completed');
}

runMigration();
