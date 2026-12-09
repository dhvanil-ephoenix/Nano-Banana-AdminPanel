'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Edit2, Trash2, ToggleLeft, ToggleRight, Layers, Monitor, Zap } from 'lucide-react';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';

const HEATMAP_COLORS = {
    low: 'bg-green-500/10 text-green-400 border-green-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    high: 'bg-red-500/10 text-red-400 border-red-500/20',
};



interface FeedbackTypeCardProps {
    type: FeedbackType;
    onEdit?: (id: string) => void;
    onDelete?: (type: FeedbackType) => void;
    onToggleActive?: (id: string, isActive: boolean) => void;
    showActions?: boolean;
}

export function FeedbackTypeCard({
    type,
    onEdit,
    onDelete,
    onToggleActive,
    showActions = true,
}: FeedbackTypeCardProps) {
    const router = useRouter();

    return (
        <div
            className={`border rounded-xl bg-card p-4 transition-all hover:border-accent/40 cursor-pointer ${!type.isActive ? 'opacity-60' : ''
                }`}
            onClick={() => router.push(`/feedback-system/types/view/${type.id}`)}
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-primary text-sm truncate">{type.name}</h3>
                    <p className="text-xs text-secondary mt-0.5">
                        {type.flow.length} step{type.flow.length !== 1 ? 's' : ''} in flow
                    </p>
                </div>
                <span
                    className={`text-[10px] px-2 py-0.5 rounded-full border font-medium shrink-0 ${HEATMAP_COLORS[type.display.userHeatmap]
                        }`}
                >
                    {type.display.userHeatmap.toUpperCase()} heat
                </span>
            </div>

            {/* Meta badges */}
            <div className="flex flex-wrap gap-1.5 mb-3">
                <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 bg-background border border-border rounded-full text-secondary">
                    <Monitor size={10} />
                    {type.appLocation.screenName || 'Unknown Screen'}
                </span>
            </div>

            {/* Trigger detail */}
            <p className="text-xs text-secondary">
                Every {type.trigger.frequency}x · Cooldown {type.trigger.cooldownHours}h ·{' '}
                {type.trigger.maxShowCount === -1 ? 'Unlimited' : `Max ${type.trigger.maxShowCount}`}
            </p>

            {/* Actions */}
            {showActions && (
                <div
                    className="flex items-center gap-2 mt-3 pt-3 border-t border-border"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={() => onToggleActive?.(type.id, !type.isActive)}
                        className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-colors ${type.isActive
                                ? 'text-green-400 hover:bg-green-500/10'
                                : 'text-secondary hover:bg-card'
                            }`}
                    >
                        {type.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                        {type.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <div className="flex-1" />
                    <button
                        onClick={() => onEdit?.(type.id)}
                        className="p-1.5 rounded-lg hover:bg-accent/10 text-secondary hover:text-accent transition-colors"
                    >
                        <Edit2 size={14} />
                    </button>
                    <button
                        onClick={() => onDelete?.(type)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-secondary hover:text-red-400 transition-colors"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            )}
        </div>
    );
}
