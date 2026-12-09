'use client';

import React from 'react';
import { Icons } from '@/config/icons';
import { NotificationPreferences } from '@/lib/types/user.types';

interface PersonalSettingsFormProps {
    preferences: NotificationPreferences;
    onPreferenceChange: (id: keyof NotificationPreferences, value: boolean) => void;
    disabled?: boolean;
}

export default function PersonalSettingsForm({
    preferences,
    onPreferenceChange,
    disabled = false,
}: PersonalSettingsFormProps) {
    const settings = [
        {
            id: 'imageGeneration' as keyof NotificationPreferences,
            label: 'Image Generation Notifications',
            description: 'Receive notifications when your image generation is complete',
            enabled: preferences.imageGeneration,
        },
        {
            id: 'contentUpdate' as keyof NotificationPreferences,
            label: 'Content Update Notifications',
            description: 'Receive notifications for new prompts and categories',
            enabled: preferences.contentUpdate,
        },
    ];

    return (
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
            <div className="p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
                        <Icons.appSettings size={20} className="text-accent" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-primary font-heading">
                            Personal Settings
                        </h3>
                        <p className="text-sm text-secondary font-body">Configure notification preferences</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {settings.map((item) => {
                        const Icon = item.enabled ? Icons.bell : Icons.bellOff;
                        return (
                            <div
                                key={item.id}
                                className="bg-background rounded-lg p-4 border border-primary/10"
                            >
                                <div className="flex items-start gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.enabled ? 'bg-accent/20' : 'bg-secondary/20'}`}>
                                        <Icon size={20} className={item.enabled ? 'text-accent' : 'text-secondary'} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <p className="text-sm text-secondary font-body">{item.label}</p>
                                            <button
                                                type="button"
                                                onClick={() => onPreferenceChange(item.id, !item.enabled)}
                                                disabled={disabled}
                                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${item.enabled ? 'bg-accent' : 'bg-secondary/40'
                                                    }`}
                                            >
                                                <span
                                                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${item.enabled ? 'translate-x-5' : 'translate-x-1'
                                                        }`}
                                                />
                                            </button>
                                        </div>
                                        <p className="text-xs text-secondary font-body leading-relaxed">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
