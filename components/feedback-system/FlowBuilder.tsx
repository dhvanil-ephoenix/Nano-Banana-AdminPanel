'use client';

import React from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import {
    FlowStep,
    FlowRedirectType,
} from '@/lib/types/feedback-dynamic.types';
import { Icons } from '@/config/icons';

const REDIRECT_TYPES: { value: FlowRedirectType; label: string }[] = [
    { value: 'next_step', label: 'Go to Next Step' },
    { value: 'store_review', label: 'Open Store Review Page' },
    { value: 'custom_screen', label: 'Custom Review Screen' },
    { value: 'in_app_rating', label: 'In-App Rating' },
    { value: 'dismiss', label: 'Dismiss' },
];

interface FlowBuilderProps {
    flow: FlowStep[];
    onAddStep: () => void;
    onRemoveStep: (index: number) => void;
    onUpdateStep: (index: number, key: keyof FlowStep, value: any) => void;
    onUpdateContent: (index: number, key: keyof FlowStep['content'], value: string) => void;
    onUpdateRedirect: (
        index: number,
        direction: 'redirectOnPositive' | 'redirectOnNegative',
        type: FlowRedirectType
    ) => void;
}

export function FlowBuilder({
    flow,
    onAddStep,
    onRemoveStep,
    onUpdateStep,
    onUpdateContent,
    onUpdateRedirect,
}: FlowBuilderProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-md font-bold text-primary font-heading flex items-center gap-3">
                    User Flow Steps
                    <span className="text-[10px] tracking-widest font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
                        {flow.length} {flow.length === 1 ? 'Step' : 'Steps'}
                    </span>
                </h3>
                <button
                    type="button"
                    onClick={onAddStep}
                    className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl bg-accent text-primary hover:bg-accent/90 transition-all font-semibold group"
                >
                    <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />
                    Add New Step
                </button>
            </div>

            {flow.map((step, index) => (
                <div
                    key={index}
                    className="border border-accent/10 rounded-xl p-5 space-y-6 relative transition-all duration-300 hover:border-accent/20"
                >
                    {/* Step header */}
                    <div className="flex items-center justify-between border-b border-accent/10 pb-4">
                        <div className="flex items-center gap-3">
                            <span className="w-10 h-10 rounded-xl bg-accent text-primary text-xl font-bold flex items-center justify-center font-heading">
                                {step.step}
                            </span>
                            <div>
                                <h4 className="text-sm font-bold text-primary font-heading">Step {step.step}</h4>
                                <p className="text-[10px] text-secondary font-body font-medium uppercase tracking-wider">Configure Interaction</p>
                            </div>
                        </div>
                        {flow.length > 1 && (
                            <button
                                type="button"
                                onClick={() => onRemoveStep(index)}
                                className="text-secondary/40 hover:text-red-500 hover:bg-red-500/10 transition-all p-2 rounded-lg"
                                title="Remove Step"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                    </div>



                    {/* Content */}
                    <div className="space-y-4 pt-2">
                        <label className="text-sm font-semibold text-accent mb-2 px-0.5 flex items-center gap-1.5">Step Content</label>
                        <div className="grid grid-cols-1 gap-4">
                            <input
                                type="text"
                                placeholder="Step Title *"
                                value={step.content.title}
                                onChange={(e) => onUpdateContent(index, 'title', e.target.value)}
                                className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                            />
                            <textarea
                                placeholder="Description (optional context for users)"
                                value={step.content.description}
                                onChange={(e) => onUpdateContent(index, 'description', e.target.value)}
                                rows={2}
                                className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-secondary mb-1.5 px-0.5">Positive Btn Text *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Rate Us"
                                    value={step.content.positiveButtonText}
                                    onChange={(e) => onUpdateContent(index, 'positiveButtonText', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-secondary mb-1.5 px-0.5">Negative Btn Text</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Not now"
                                    value={step.content.negativeButtonText}
                                    onChange={(e) => onUpdateContent(index, 'negativeButtonText', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Redirects */}
                    <div className="space-y-3 pt-2">
                        <label className="text-sm font-semibold text-accent mb-1.5 px-0.5 flex items-center gap-1.5">Redirect Actions</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-primary mb-1.5 px-0.5 flex items-center gap-1.5">
                                    On Positive Response
                                </label>
                                <div className="relative">
                                    <select
                                        value={step.redirectOnPositive.type}
                                        onChange={(e) => onUpdateRedirect(index, 'redirectOnPositive', e.target.value as FlowRedirectType)}
                                        className="w-full pl-4 pr-10 py-2.5 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 appearance-none"
                                    >
                                        {REDIRECT_TYPES.map((r) => (
                                            <option key={r.value} value={r.value}>{r.label}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-secondary">
                                        <Icons.chevronDown size={14} />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-primary mb-1.5 px-0.5 flex items-center gap-1.5">
                                    On Negative Response
                                </label>
                                <div className="relative">
                                    <select
                                        value={step.redirectOnNegative.type}
                                        onChange={(e) => onUpdateRedirect(index, 'redirectOnNegative', e.target.value as FlowRedirectType)}
                                        className="w-full pl-4 pr-10 py-2.5 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 appearance-none"
                                    >
                                        {REDIRECT_TYPES.filter((r) => r.value !== 'next_step').map((r) => (
                                            <option key={r.value} value={r.value}>{r.label}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-secondary">
                                        <Icons.chevronDown size={14} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {flow.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-accent/10 rounded-xl bg-accent/5 text-secondary text-sm font-body">
                    <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                        <Icons.cornerDownRight size={20} className="text-accent" />
                    </div>
                    <p className="font-semibold text-primary/70">No steps defined yet.</p>
                    <p className="mt-1">Click "Add New Step" above to start building your flow.</p>
                </div>
            )}
        </div>
    );
}
