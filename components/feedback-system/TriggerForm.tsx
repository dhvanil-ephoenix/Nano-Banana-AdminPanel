'use client';

import React from 'react';
import {
    TriggerConfig,
} from '@/lib/types/feedback-dynamic.types';
import { Icons } from '@/config/icons';

interface TriggerFormProps {
    trigger: TriggerConfig;
    onChange: (key: keyof TriggerConfig, value: any) => void;
}

export function TriggerForm({ trigger, onChange }: TriggerFormProps) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* N value */}
                <div>
                    <label className="block text-sm font-semibold text-primary mb-2 font-body">
                        Show every... (N) <span className="text-secondary">*</span>
                    </label>
                    <input
                        type="number"
                        min={1}
                        value={trigger.frequency}
                        onChange={(e) => onChange('frequency', Number(e.target.value))}
                        className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                    <p className="text-xs text-secondary mt-1.5 font-body italic">
                        e.g. 2 = show every 2nd time the event fires
                    </p>
                </div>
                {/* Cooldown */}
                <div>
                    <label className="block text-sm font-semibold text-primary mb-2 font-body">
                        Cooldown (hours)
                    </label>
                    <input
                        type="number"
                        min={0}
                        value={trigger.cooldownHours}
                        onChange={(e) => onChange('cooldownHours', Number(e.target.value))}
                        className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                    <p className="text-xs text-secondary mt-1.5 font-body italic">
                        Min hours before showing again. 0 = no cooldown.
                    </p>
                </div>

                {/* Max Show Count */}
                <div>
                    <label className="block text-sm font-semibold text-primary mb-2 font-body">
                        Max show count <span className="text-secondary/50 font-normal">(-1 = unlimited)</span>
                    </label>
                    <input
                        type="number"
                        min={-1}
                        value={trigger.maxShowCount}
                        onChange={(e) => onChange('maxShowCount', Number(e.target.value))}
                        className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                </div>
            </div>
        </div>
    );
}
