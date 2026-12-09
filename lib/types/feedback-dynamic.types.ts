import { Timestamp } from 'firebase/firestore';

//  Enums / Literal Types ─────────────────────────────────────────────────

export type UserHeatmap = 'low' | 'medium' | 'high';
export type FlowRedirectType =
    | 'next_step'
    | 'store_review'
    | 'custom_screen'
    | 'in_app_rating'
    | 'dismiss';

export type FeedbackResponse =
    | 'positive'
    | 'negative'
    | 'dismissed';



//  Sub-shapes ────────────────────────────────────────────────────────────

export interface FlowStepContent {
    title: string;
    description: string;
    positiveButtonText: string;
    negativeButtonText: string;
}

export interface FlowRedirect {
    type: FlowRedirectType;
}

export interface FlowStep {
    step: number;
    content: FlowStepContent;
    redirectOnPositive: FlowRedirect;
    redirectOnNegative: FlowRedirect;
}

export interface TriggerConfig {
    frequency: number;               // Every Nth occurrence
    cooldownHours: number;           // Min hours between re-shows (0 = no cooldown)
    maxShowCount: number;            // -1 = unlimited
}

export interface DisplayConfig {
    userHeatmap: UserHeatmap;
}

export interface AppLocation {
    screenName: string;              // Human label: "Image Result Screen"
    notes: string;                   // Admin-facing description
}

//  Soft Delete Mixin ────────────────────────────────────────────────────

export interface SoftDeleteFields {
    isDeleted: boolean;
    deletedAt: Timestamp | null;
    deletedBy: string | null;
    restoredAt: Timestamp | null;
    restoredBy: string | null;
}

//  GroupTypeEntry: embedded in feedback_groups.assignedTypes array ────────
// Replaces the separate feedback_group_assignments collection (Approach 2)

export interface GroupTypeEntry {
    typeId: string;    // References a feedback_types doc
    isActive: boolean; // Per-type toggle within this group
}

//  Collection 1: feedback_groups ───────────────────────────────────────

export interface FeedbackGroup extends SoftDeleteFields {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    priority: number;
    assignedTypes: GroupTypeEntry[]; // Embedded array — replaces feedback_group_assignments
    createdAt: Timestamp;
    updatedAt: Timestamp;
    createdBy: string;
    updatedBy: string | null;
}

export interface CreateFeedbackGroupInput {
    name: string;
    description: string;
    isActive: boolean;
    priority: number;
    createdBy: string;
}

export interface UpdateFeedbackGroupInput {
    name?: string;
    description?: string;
    isActive?: boolean;
    priority?: number;
    updatedBy?: string;
}

//  Collection 2: feedback_types ─────────────────────────────────────────

export interface FeedbackType extends SoftDeleteFields {
    id: string;
    key: string;
    name: string;
    description: string;
    isActive: boolean;
    trigger: TriggerConfig;
    display: DisplayConfig;
    appLocation: AppLocation;
    flow: FlowStep[];
    createdAt: Timestamp;
    updatedAt: Timestamp;
    createdBy: string;
    updatedBy: string | null;
}

export interface CreateFeedbackTypeInput {
    key: string;
    name: string;
    description: string;
    isActive: boolean;
    trigger: TriggerConfig;
    display: DisplayConfig;
    appLocation: AppLocation;
    flow: FlowStep[];
    createdBy: string;
}

export interface UpdateFeedbackTypeInput {
    key?: string;
    name?: string;
    description?: string;
    isActive?: boolean;
    trigger?: TriggerConfig;
    display?: DisplayConfig;
    appLocation?: AppLocation;
    flow?: FlowStep[];
    updatedBy?: string;
}

// NOTE: feedback_group_assignments collection is REMOVED.
// Assignments are now stored as GroupTypeEntry[] inside FeedbackGroup.assignedTypes

//  Collection 3: users/{userId}/feedbackState/{typeId} ────────────────
//  Tracks per-user trigger state. Mobile reads + writes this.
//  Used to decide WHEN to show feedback (frequency, cooldown, maxShowCount checks).

export interface UserFeedbackState {
    typeId: string;                    // which feedback type this tracks
    eventFireCount: number;            // how many times the trigger event fired for this user
    totalShownCount: number;           // how many times feedback was shown to this user
    lastShownAt: Timestamp | null;     // when it was last shown (for cooldown check)
    updatedAt: Timestamp;              // last write time
}

//  Collection 4: feedback_responses/{autoId} ───────────────────────────
//  Stores what the user actually answered. Admin reads for analytics.
//  One document per user response (positive / negative / dismissed).

export interface FeedbackResponseRecord {
    id: string;                        // auto-generated
    userId: string;                    // who responded
    feedbackTypeId: string;            // which type was shown
    groupId: string;                   // which group triggered it
    response: FeedbackResponse;        // 'positive' | 'negative' | 'dismissed'
    stepReachedAt: number;             // which flow step user was on when they responded
    respondedAt: Timestamp;            // when they responded
}

export interface CreateFeedbackResponseInput {
    userId: string;
    feedbackTypeId: string;
    groupId: string;
    response: FeedbackResponse;
    stepReachedAt: number;
}

//  Enriched / Joined Shapes ────────────────────────────────────────────

// AssignedFeedbackType: FeedbackType data merged with GroupTypeEntry metadata.
// assignmentId is REMOVED - the type is now identified by its own id (FeedbackType.id).
export interface AssignedFeedbackType extends FeedbackType {
    assignmentIsActive: boolean; // from GroupTypeEntry.isActive
}
