/**
 * Migration Script: Optimize User Notification Preferences (Flattening)
 *
 * This script moves data from the 'personal_settings/notifications' subcollection
 * directly into a 'notificationPreferences' field on the user document.
 * This optimizes performance by reducing the number of Firestore read operations.
 *
 * Usage:
 *   node scripts/optimize-user-preferences.js
 *
 * Dry Run:
 *   node scripts/optimize-user-preferences.js --dry-run
 */

const admin = require("firebase-admin");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config({ path: ".env.local" });

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
    console.log("[SUCCESS] Firebase Admin initialized successfully");
  } catch (error) {
    console.error("[ERROR] Firebase Admin initialization error:", error);
    process.exit(1);
  }
}

const db = admin.firestore();

const DEFAULT_PREFERENCES = {
  imageGeneration: true,
  contentUpdate: true,
};

async function optimizeUserPreferences() {
  const isDryRun = process.argv.includes("--dry-run");

  console.log(
    `\n[START] ${isDryRun ? "DRY RUN: " : ""}Starting optimization: Flattening user preferences...`,
  );
  console.log("================================================\n");

  try {
    const usersRef = db.collection("users");
    const snapshot = await usersRef.get();

    if (snapshot.empty) {
      console.log("[WARNING] No users found.");
      return;
    }

    console.log(`[INFO] Found ${snapshot.size} users to process\n`);

    let totalUpdated = 0;
    let totalSkipped = 0;
    let batch = db.batch();
    let batchCount = 0;
    const BATCH_SIZE = 400;

    for (const doc of snapshot.docs) {
      const userData = doc.data();
      const userId = doc.id;

      // 1. Check subcollection for current settings
      const notificationsRef = doc.ref
        .collection("personal_settings")
        .doc("notifications");
      const notificationsDoc = await notificationsRef.get();

      let prefsToMigrate = DEFAULT_PREFERENCES;
      let subcollectionExists = false;

      if (notificationsDoc.exists) {
        const subData = notificationsDoc.data();
        prefsToMigrate = {
          imageGeneration:
            subData.imageGeneration !== undefined
              ? subData.imageGeneration
              : true,
          contentUpdate:
            subData.contentUpdate !== undefined ? subData.contentUpdate : true,
        };
        subcollectionExists = true;
      }

      // 2. Check if the root doc already has the preferences (avoid redundant work)
      if (
        userData.notificationPreferences &&
        JSON.stringify(userData.notificationPreferences) ===
          JSON.stringify(prefsToMigrate)
      ) {
        totalSkipped++;
        // console.log(`[SKIP] ${userData.email || userId} already optimized`);
        continue;
      }

      if (!isDryRun) {
        // Update root doc
        batch.update(doc.ref, {
          notificationPreferences: prefsToMigrate,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        batchCount++;
      }

      totalUpdated++;
      console.log(
        `[${isDryRun ? "PREVIEW" : "QUEUE"}] ${userData.email || userId} -> Flattening preferences`,
      );

      if (batchCount >= BATCH_SIZE) {
        await batch.commit();
        console.log(`\n[COMMIT] Committed batch of ${batchCount} updates\n`);
        batch = db.batch();
        batchCount = 0;
      }
    }

    if (batchCount > 0) {
      await batch.commit();
      console.log(
        `\n[COMMIT] Committed final batch of ${batchCount} updates\n`,
      );
    }

    console.log("\n================================================");
    console.log(
      `[SUCCESS] Optimization ${isDryRun ? "preview " : ""}completed!`,
    );
    console.log("================================================");
    console.log(`Total users processed: ${snapshot.size}`);
    console.log(
      `Users ${isDryRun ? "to be updated" : "updated"}:    ${totalUpdated}`,
    );
    console.log(`Users skipped:         ${totalSkipped}`);
    console.log("================================================\n");
  } catch (error) {
    console.error("\n[ERROR] Optimization failed:", error);
    process.exit(1);
  }
}

optimizeUserPreferences();
