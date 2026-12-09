'use client';

import React from 'react';
import { Icons } from '@/config/icons';
import { AssignmentPanel } from './AssignmentPanel';
import { AssignedFeedbackType, FeedbackType } from '@/lib/types/feedback-dynamic.types';

interface AssignmentSectionProps {
    assignedTypes: AssignedFeedbackType[];
    availableTypes: FeedbackType[];
    isProcessing?: boolean;
    onAdd: (typeId: string) => void;
    onRemove: (typeId: string) => void;

    onToggle: (typeId: string, isActive: boolean) => void;
    loading?: boolean;
}

/**
 * Reusable section for managing feedback type assignments.
 * Includes the section header and the logic-heavy AssignmentPanel.
 */
export function AssignmentSection({
    assignedTypes,
    availableTypes,
    isProcessing = false,
    onAdd,
    onRemove,
    onToggle,
    loading = false
}: AssignmentSectionProps) {
    if (loading) {
        return (
            <div className="border-t border-primary/10 pt-8">
                <div className="flex items-center justify-center py-12">
                    <div className="relative w-12 h-12">
                        <div className="absolute inset-0 border-4 border-accent/20 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="border-t border-primary/10 pt-8 space-y-6">
            <div className="mb-6 pb-6 border-b border-primary/10 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-primary font-heading tracking-tight">Active Assignments</h2>
                    <p className="text-secondary text-sm mt-1 font-body">
                        Individual type overrides will be applied here.
                    </p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-background rounded-lg border border-primary/5">
                    <Icons.layers size={16} className="text-secondary" />
                    <span className="text-xs font-bold text-primary font-body">
                        {assignedTypes.length} Active Types
                    </span>
                </div>
            </div>
            
            <AssignmentPanel
                assignedTypes={assignedTypes}
                availableTypes={availableTypes}
                isProcessing={isProcessing}
                onAdd={onAdd}
                onRemove={onRemove}
                onToggle={onToggle}
            />
        </div>
    );
}
