'use client';

import React, { useState } from 'react';
import { Icons } from '@/config/icons';
import { AssignedFeedbackType, FeedbackType } from '@/lib/types/feedback-dynamic.types';

interface AssignmentPanelProps {
    assignedTypes: AssignedFeedbackType[];
    availableTypes: FeedbackType[];
    isProcessing: boolean;
    onAdd: (typeId: string) => void;
    onRemove: (typeId: string) => void;    // typeId = FeedbackType.id (no more assignmentId)
    onToggle: (typeId: string, isActive: boolean) => void; // typeId = FeedbackType.id
}



export function AssignmentPanel({
    assignedTypes,
    availableTypes,
    isProcessing,
    onAdd,
    onRemove,
    onToggle,
}: AssignmentPanelProps) {
    const [pickerOpen, setPickerOpen] = useState(false);
    const [search, setSearch] = useState('');

    const filteredAvailable = availableTypes.filter((t) =>
        t.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-5">

            {/* Header row */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                        <Icons.layers size={16} className="text-accent" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-primary font-body">
                            Assigned Types
                            <span className="ml-2 text-xs font-normal text-secondary bg-background px-2 py-0.5 rounded-full border border-primary/10">
                                {assignedTypes.length}
                            </span>
                        </p>
                        <p className="text-xs text-secondary font-body">Toggle to enable/disable assigned types</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setPickerOpen((v) => !v)}
                    disabled={availableTypes.length === 0 || isProcessing}
                    className="flex items-center gap-2 px-4 py-2 bg-accent text-primary text-sm font-semibold rounded-lg hover:bg-accent/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <Icons.plus size={16} />
                    Assign Type
                </button>
            </div>

            {/* Type Picker */}
            {pickerOpen && (
                <div className="border border-primary/10 rounded-xl bg-background p-5 space-y-3">
                    <div className="flex items-center justify-between mb-3 px-1">
                        <p className="text-sm font-semibold text-primary font-body">Available Types</p>
                        <button
                            onClick={() => { setPickerOpen(false); setSearch(''); }}
                            className="text-secondary hover:text-primary transition-colors"
                        >
                            <Icons.x size={16} />
                        </button>
                    </div>
                    <div className="relative">
                        <Icons.search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
                        <input
                            type="text"
                            placeholder="Search types..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2.5 bg-white border border-primary/10 rounded-lg text-sm text-primary placeholder-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent font-body"
                        />
                    </div>
                    <div className="max-h-96 overflow-y-auto space-y-1.5">
                        {filteredAvailable.map((type) => (
                            <button
                                key={type.id}
                                type="button"
                                onClick={() => { onAdd(type.id); setPickerOpen(false); setSearch(''); }}
                                disabled={isProcessing}
                                className="w-full text-left px-3 py-2.5 rounded-lg bg-white hover:bg-accent/10 border border-primary/10 hover:border-accent/30 transition-all group"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-primary font-body truncate">{type.name}</p>
                                        <p className="text-xs text-secondary font-body mt-0.5">
                                            {type.appLocation.screenName || 'Unknown Screen'}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}
                        {filteredAvailable.length === 0 && (
                            <div className="text-center py-6">
                                <Icons.layers size={24} className="text-secondary/40 mx-auto mb-2" />
                                <p className="text-xs text-secondary font-body">No available types to assign.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Assigned List */}
            <div className="space-y-2">
                {assignedTypes.map((type) => (
                    <div
                        key={type.id}
                        className="group flex items-center gap-4 bg-white border border-primary/10 rounded-lg p-3 transition-all hover:border-accent"
                    >

                        {/* Type Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-primary font-body truncate">
                                {type.name}
                            </p>
                            <p className="text-xs text-secondary font-body mt-0.5 truncate">
                                {type.appLocation.screenName || 'Unknown Screen'} · {type.flow.length} step{type.flow.length !== 1 ? 's' : ''}
                            </p>
                        </div>

                        {/* Toggle Switch */}
                        <button
                            type="button"
                            onClick={() => onToggle(type.id, !type.assignmentIsActive)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${type.assignmentIsActive ? 'bg-accent' : 'bg-secondary/30'}`}
                            title={type.assignmentIsActive ? 'Active' : 'Disabled'}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${type.assignmentIsActive ? 'translate-x-6' : 'translate-x-1'}`}
                            />
                        </button>

                        {/* Remove Button */}
                        <button
                            type="button"
                            onClick={() => onRemove(type.id)}
                            disabled={isProcessing}
                            className="shrink-0 p-2 text-secondary hover:text-white hover:bg-secondary rounded-lg transition-all"
                            title="Remove assignment"
                        >
                            <Icons.trash size={16} />
                        </button>
                    </div>
                ))}

                {assignedTypes.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-primary/10 rounded-xl bg-background">
                        <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-3">
                            <Icons.layers size={22} className="text-accent/60" />
                        </div>
                        <p className="text-sm font-semibold text-primary font-body mb-1">No types assigned yet</p>
                        <p className="text-xs text-secondary font-body text-center max-w-xs">
                            Click &ldquo;Assign Type&rdquo; above to add feedback triggers to this group.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
