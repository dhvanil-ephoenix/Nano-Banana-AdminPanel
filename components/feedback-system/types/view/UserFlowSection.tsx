'use client';

import React from 'react';
import { Icons } from '@/config/icons';
import { FlowStep } from '@/lib/types/feedback-dynamic.types';

interface UserFlowSectionProps {
    flow: FlowStep[];
}



const REDIRECT_LABELS: Record<string, string> = {
    next_step: 'Next Step',
    store_review: 'Play / App Store Review',
    custom_screen: 'Custom Screen',
    in_app_rating: 'In-App Rating',
    dismiss: 'Dismiss Flow',
};

export default function UserFlowSection({ flow }: UserFlowSectionProps) {
    if (!flow || flow.length === 0) {
        return (
            <div className="bg-background/50 rounded-lg p-12 border border-dashed border-primary/10 text-center">
                <div className="w-16 h-16 bg-secondary/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-secondary/10">
                    <Icons.layers size={32} className="text-secondary/20" />
                </div>
                <h4 className="text-lg font-bold text-primary font-heading mb-1">No Flow Defined</h4>
                <p className="text-secondary text-sm font-body max-w-xs mx-auto">
                    This feedback type doesn't have any interaction steps configured yet.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-0 relative">
            {/* The Vertical Line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-primary/10" />

            {flow.map((step, index) => (
                <div key={step.step} className="relative pl-16 pb-12 last:pb-0 group">
                    {/* Step Node */}
                    <div className="absolute left-0 top-0 w-12 h-12 rounded-lg bg-white border border-primary/10 flex items-center justify-center  z-10 transition-colors group-hover:border-accent/40">
                        <span className="text-lg font-bold text-primary font-heading">
                            {step.step}
                        </span>
                    </div>

                    {/* Step Card */}
                    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden transition-all group-hover:border-accent/20">
                        {/* Card Header */}
                        <div className="px-6 py-4 bg-background border-b border-primary/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-accent/10 rounded-lg">
                                    <Icons.layers size={18} className="text-accent" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-primary font-heading uppercase tracking-wide">
                                        Flow Step
                                    </h4>
                                    <p className="text-[10px] text-secondary font-body font-bold mt-0.5">STEP {step.step}</p>
                                </div>
                            </div>
                        </div>

                        {/* Card Body */}
                        <div className="p-6 space-y-8">
                            {/* Text Content */}
                            <div className="grid grid-cols-1 gap-8">
                                <div className="space-y-1">
                                    <p className="text-sm text-secondary font-body mb-1 flex items-center gap-2">
                                        <Icons.fileText size={14} />
                                        Step Title
                                    </p>
                                    <p className="text-base font-semibold text-primary font-body leading-tight">
                                        {step.content.title || <span className="text-secondary/40 italic font-normal">No title defined</span>}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-secondary font-body mb-1 flex items-center gap-2">
                                        <Icons.paragraph size={14} />
                                        Description
                                    </p>
                                    <p className="text-base font-medium text-secondary font-body leading-relaxed">
                                        {step.content.description || <span className="text-secondary/40 italic font-normal">No description defined</span>}
                                    </p>
                                </div>
                            </div>

                            {/* Actions / Buttons */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                {/* Positive Action */}
                                <div className="bg-background border border-primary/10 rounded-lg p-4 flex flex-col justify-between gap-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-accent">Positive Choice</span>
                                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                                            <Icons.check size={16} className="text-green-600" />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <p className="text-base font-semibold text-primary font-body">&ldquo;{step.content.positiveButtonText}&rdquo;</p>
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full border border-accent/20">
                                            <Icons.cornerDownRight size={12} className="text-accent" />
                                            <span className="text-xs font-bold text-accent font-body">
                                                {REDIRECT_LABELS[step.redirectOnPositive.type] ?? step.redirectOnPositive.type}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Negative Action */}
                                <div className="bg-background border border-primary/10 rounded-lg p-4 flex flex-col justify-between gap-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-accent">Negative Choice</span>
                                        <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                                            <Icons.x size={16} className="text-orange-600" />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <p className="text-base font-semibold text-primary font-body">&ldquo;{step.content.negativeButtonText}&rdquo;</p>
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/10 rounded-full border border-secondary/20">
                                            <Icons.cornerDownRight size={12} className="text-secondary" />
                                            <span className="text-xs font-bold text-secondary font-body">
                                                {REDIRECT_LABELS[step.redirectOnNegative.type] ?? step.redirectOnNegative.type}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
