'use client';

import React from 'react';
import {
    AppLocation,
} from '@/lib/types/feedback-dynamic.types';
import { Icons } from '@/config/icons';

interface LocationPickerProps {
    location: AppLocation;
    onChange: (key: keyof AppLocation, value: any) => void;
}

export function LocationPicker({ location, onChange }: LocationPickerProps) {
    return (
        <div className="space-y-6">


            {/* Screen Name (editable override) */}
            <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">
                    Screen Display Name <span className="text-secondary/50 font-normal">(Admin Label)</span>
                </label>
                <input
                    type="text"
                    value={location.screenName}
                    onChange={(e) => onChange('screenName', e.target.value)}
                    placeholder="e.g. Image Result Screen"
                    className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
            </div>

            {/* Notes */}
            <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">
                    Display Notes <span className="text-secondary/50 font-normal">(Optional)</span>
                </label>
                <textarea
                    value={location.notes}
                    onChange={(e) => onChange('notes', e.target.value)}
                    rows={3}
                    placeholder="e.g. Appears below the action buttons after image renders"
                    className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
                />
            </div>
        </div>
    );
}
