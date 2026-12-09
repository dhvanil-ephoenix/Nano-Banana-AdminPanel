'use client';

import React from 'react';
import { Icons } from '@/config/icons';
import { NotificationPreferences } from '@/lib/types/user.types';

interface PersonalSettingsSectionProps {
    preferences: NotificationPreferences;
}

export default function PersonalSettingsSection({ preferences }: PersonalSettingsSectionProps) {
    const settings = [
        {
            id: 'imageGeneration',
            label: 'Image Generation Notifications',
            description: 'Receive notifications when your image generation is complete',
            enabled: preferences.imageGeneration,
        },
        {
            id: 'contentUpdate',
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
                        <p className="text-sm text-secondary font-body">Notification preferences</p>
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
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.enabled
                                                ? 'bg-accent/20 text-primary border border-accent/30'
                                                : 'bg-secondary/20 text-secondary border border-secondary/30'
                                                }`}>
                                                {item.enabled ? 'Enabled' : 'Disabled'}
                                            </span>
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

                {preferences.updatedAt && (
                    <div className="mt-6 pt-4 border-t border-primary/10 flex justify-end">
                        <p className="text-[10px] text-secondary font-body italic">
                            Last updated: {new Date(preferences.updatedAt.toMillis()).toLocaleString()}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
