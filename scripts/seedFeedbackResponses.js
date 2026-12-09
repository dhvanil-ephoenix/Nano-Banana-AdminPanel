/**
 * Seeder Script — Dummy Feedback Responses + User Feedback State
 *
 * Seeds the following Firestore collections:
 *   - feedback_responses/{autoId}
 *   - users/{userId}/feedbackState/{typeId}
 *
 * Usage:
 *   node scripts/seedFeedbackResponses.js
 */

require("dotenv").config({ path: ".env.local" });
const admin = require("firebase-admin");

if (!admin.apps.length) {
  try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    if (serviceAccountPath) {
      const serviceAccount = require(serviceAccountPath);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        }),
      });
    }
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
    process.exit(1);
  }
}

const db = admin.firestore();

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return admin.firestore.Timestamp.fromDate(d);
}

function weightedPick(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

async function fetchGoogleUsers() {
  const snapshot = await db
    .collection("users")
    .where("provider", "==", "google")
    .where("isDeleted", "==", false)
    .get();
  return snapshot.docs.map((doc) => ({ id: doc.id }));
}

async function fetchActiveGroupsWithTypes() {
  const groupsSnap = await db
    .collection("feedback_groups")
    .where("isDeleted", "==", false)
    .where("isActive", "==", true)
    .get();

  const allTypeIds = new Set();
  const groups = groupsSnap.docs.map((doc) => {
    const data = doc.data();
    (data.assignedTypes || []).forEach((entry) => {
      if (entry.isActive) allTypeIds.add(entry.typeId);
    });
    return {
      id: doc.id,
      assignedTypes: (data.assignedTypes || []).filter((e) => e.isActive),
    };
  });

  const typeMap = {};
  for (const typeId of allTypeIds) {
    const typeDoc = await db.collection("feedback_types").doc(typeId).get();
    if (typeDoc.exists) {
      const d = typeDoc.data();
      typeMap[typeId] = {
        id: typeId,
        trigger: d.trigger,
        flow: d.flow || [],
      };
    }
  }
  return { groups, typeMap };
}

function buildFeedbackState(typeId, trigger) {
  const freq = trigger.frequency || 1;
  const maxShow = trigger.maxShowCount;
  const showCount = Math.floor(Math.random() * 4) + 1;
  const totalShownCount = maxShow !== -1 ? Math.min(showCount, maxShow) : showCount;
  const eventFireCount = freq * totalShownCount + Math.floor(Math.random() * freq);
  const lastShownDaysAgo = Math.floor(Math.random() * 10) + 1;

  return {
    typeId,
    eventFireCount,
    totalShownCount,
    lastShownAt: daysAgo(lastShownDaysAgo),
    updatedAt: daysAgo(lastShownDaysAgo),
  };
}

function buildResponseRecords(userId, groupId, type, state) {
  const records = [];
  const { totalShownCount } = state;
  const flowLength = type.flow.length;
  const responses = ["positive", "negative", "dismissed"];
  const weights = [0.6, 0.15, 0.25];

  for (let i = 0; i < totalShownCount; i++) {
    const daysOffset = (totalShownCount - 1 - i) * 5 + Math.floor(Math.random() * 3);
    const response = weightedPick(responses, weights);
    let stepReachedAt = response === "positive" ? flowLength : 1;

    records.push({
      userId,
      feedbackTypeId: type.id,
      groupId,
      response,
      stepReachedAt,
      respondedAt: daysAgo(daysOffset),
    });
  }
  return records;
}

async function seedFeedbackResponses() {
  console.log("🚀 Seeding Feedback Responses...");

  const users = await fetchGoogleUsers();
  const { groups, typeMap } = await fetchActiveGroupsWithTypes();

  for (const user of users) {
    for (const group of groups) {
      for (const entry of group.assignedTypes) {
        const type = typeMap[entry.typeId];
        if (!type) continue;

        const state = buildFeedbackState(type.id, type.trigger);
        await db.collection("users").doc(user.id).collection("feedbackState").doc(type.id).set(state);

        const records = buildResponseRecords(user.id, group.id, type, state);
        for (const record of records) {
          await db.collection("feedback_responses").add(record);
        }
      }
    }
  }
  console.log("✅ Seeding completed!");
}

seedFeedbackResponses()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
