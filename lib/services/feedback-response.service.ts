import {
    collection,
    doc,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
    FeedbackResponseRecord,
    CreateFeedbackResponseInput,
    FeedbackResponse,
} from '@/lib/types/feedback-dynamic.types';

const COLLECTION_NAME = 'feedback_responses';

// ─────────────────────────────────────────────────────────────────────────────
// WRITE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Save a user's feedback response to Firestore.
 * Called by mobile app when user taps positive / negative / dismisses.
 * Collection: feedback_responses/{autoId}
 */
export async function saveFeedbackResponse(
    input: CreateFeedbackResponseInput
): Promise<string> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const docRef = await addDoc(ref, {
            userId: input.userId,
            feedbackTypeId: input.feedbackTypeId,
            groupId: input.groupId,
            response: input.response,
            stepReachedAt: input.stepReachedAt,
            respondedAt: Timestamp.now(),
        });
        return docRef.id;
    } catch (error) {
        console.error('Error saving feedback response:', error);
        throw error;
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// READ (Admin analytics)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get all responses for a specific feedback type.
 * Used by admin analytics to see how users responded.
 */
export async function getResponsesByTypeId(
    typeId: string
): Promise<FeedbackResponseRecord[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('feedbackTypeId', '==', typeId),
            orderBy('respondedAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FeedbackResponseRecord));
    } catch (error) {
        console.error('Error getting responses by type:', error);
        throw error;
    }
}

/**
 * Get all responses for a specific user.
 * Used by admin to see a user's full feedback history.
 */
export async function getResponsesByUserId(
    userId: string
): Promise<FeedbackResponseRecord[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(
            ref,
            where('userId', '==', userId),
            orderBy('respondedAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FeedbackResponseRecord));
    } catch (error) {
        console.error('Error getting responses by user:', error);
        throw error;
    }
}

/**
 * Get the most recent N feedback responses.
 * Used by admin analytics Recent Responses table.
 * Default: last 20 responses ordered by respondedAt desc.
 */
export async function getRecentFeedbackResponses(
    limitCount: number = 20
): Promise<FeedbackResponseRecord[]> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(ref, orderBy('respondedAt', 'desc'), limit(limitCount));
        const snapshot = await getDocs(q);
        return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FeedbackResponseRecord));
    } catch (error) {
        console.error('Error getting recent feedback responses:', error);
        throw error;
    }
}

/**
 * Get aggregated analytics stats from feedback_responses.
 * Used by admin analytics dashboard.
 * Returns dayWise (last 30 days), monthWise (last 12 months), yearWise (last 5 years).
 */
export async function getAggregatedResponseStats(): Promise<{
    totalResponses: number;
    totalPositive: number;
    totalNegative: number;
    totalDismissed: number;
    conversionRate: number;
    dayWise: { date: string; positive: number; negative: number; dismissed: number }[];
    monthWise: { month: string; positive: number; negative: number; dismissed: number }[];
    yearWise: { year: string; positive: number; negative: number; dismissed: number }[];
}> {
    try {
        const ref = collection(db, COLLECTION_NAME);
        const q = query(ref, orderBy('respondedAt', 'desc'));
        const snapshot = await getDocs(q);
        const responses = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FeedbackResponseRecord));

        const totalResponses = responses.length;
        const totalPositive = responses.filter((r) => r.response === 'positive').length;
        const totalNegative = responses.filter((r) => r.response === 'negative').length;
        const totalDismissed = responses.filter((r) => r.response === 'dismissed').length;
        const conversionRate = totalResponses > 0
            ? Math.round((totalPositive / totalResponses) * 100)
            : 0;

        const now = new Date();

        // ── Day-wise: last 30 days ──
        const dayWise = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const dayItems = responses.filter((item) => {
                if (!item.respondedAt) return false;
                const ts = item.respondedAt.toDate ? item.respondedAt.toDate() : new Date(item.respondedAt as any);
                return ts.toDateString() === date.toDateString();
            });
            dayWise.push({
                date: dateStr,
                positive: dayItems.filter((r) => r.response === 'positive').length,
                negative: dayItems.filter((r) => r.response === 'negative').length,
                dismissed: dayItems.filter((r) => r.response === 'dismissed').length,
            });
        }

        // ── Month-wise: last 12 months ──
        const monthWise = [];
        for (let i = 11; i >= 0; i--) {
            const date = new Date(now);
            date.setMonth(date.getMonth() - i);
            const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            const monthItems = responses.filter((item) => {
                if (!item.respondedAt) return false;
                const ts = item.respondedAt.toDate ? item.respondedAt.toDate() : new Date(item.respondedAt as any);
                return ts.getMonth() === date.getMonth() && ts.getFullYear() === date.getFullYear();
            });
            monthWise.push({
                month: monthStr,
                positive: monthItems.filter((r) => r.response === 'positive').length,
                negative: monthItems.filter((r) => r.response === 'negative').length,
                dismissed: monthItems.filter((r) => r.response === 'dismissed').length,
            });
        }

        // ── Year-wise: last 5 years ──
        const yearWise = [];
        for (let i = 4; i >= 0; i--) {
            const year = now.getFullYear() - i;
            const yearItems = responses.filter((item) => {
                if (!item.respondedAt) return false;
                const ts = item.respondedAt.toDate ? item.respondedAt.toDate() : new Date(item.respondedAt as any);
                return ts.getFullYear() === year;
            });
            yearWise.push({
                year: year.toString(),
                positive: yearItems.filter((r) => r.response === 'positive').length,
                negative: yearItems.filter((r) => r.response === 'negative').length,
                dismissed: yearItems.filter((r) => r.response === 'dismissed').length,
            });
        }

        return { totalResponses, totalPositive, totalNegative, totalDismissed, conversionRate, dayWise, monthWise, yearWise };
    } catch (error) {
        console.error('Error getting aggregated response stats:', error);
        throw error;
    }
}
