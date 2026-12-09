'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';

const quickActions = [
    {
        id: 'feedback-groups',
        label: 'Feedback Groups',
        href: '/feedback-system/groups',
        icon: Icons.layers,
    },
    {
        id: 'feedback-types',
        label: 'Types Library',
        href: '/feedback-system/types',
        icon: Icons.folder,
    },
    {
        id: 'groups-trash',
        label: 'Groups Trash',
        href: '/feedback-system/groups/trash',
        icon: Icons.trash,
    },
    {
        id: 'types-trash',
        label: 'Types Trash',
        href: '/feedback-system/types/trash',
        icon: Icons.trash,
    },
    {
        id: 'feedback-analytics',
        label: 'Analytics',
        href: '/feedback-system/analytics',
        icon: Icons.chart,
    },
];

export default function FeedbackSystemPage() {
    const router = useRouter();
    const [showExportMenu, setShowExportMenu] = useState(false);

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Breadcrumbs */}
                <Breadcrumbs items={[{ label: 'Feedback System' }]} />

                {/* Header with Export Button (Exact match to app-settings) */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary font-heading">
                            Feedback System
                        </h1>
                        <p className="text-sm md:text-base text-secondary mt-2 font-body">
                            Manage in-app feedback triggers, user targeting, and flows
                        </p>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold text-sm text-primary hover:bg-background transition-colors border border-primary/10"
                        >
                            <Icons.download size={20} />
                            <span className="hidden md:inline">Export All</span>
                            <Icons.chevronDown size={16} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
                        </button>

                        {showExportMenu && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowExportMenu(false)}
                                />
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-primary/10 z-20">
                                    <div className="py-2">
                                        <button
                                            className="w-full px-4 py-2 text-left text-sm text-primary hover:bg-background transition-colors flex items-center gap-2"
                                        >
                                            <Icons.fileText size={16} />
                                            <span>Export as CSV</span>
                                        </button>
                                        <button
                                            className="w-full px-4 py-2 text-left text-sm text-primary hover:bg-background transition-colors flex items-center gap-2"
                                        >
                                            <Icons.code size={16} />
                                            <span>Export as JSON</span>
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Quick Actions (Exact match to app-settings dashboard) */}
                <div className="bg-white rounded-lg border border-primary/10 p-4 md:p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg md:text-xl font-bold text-primary font-heading">
                            Quick Actions
                        </h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
                        {quickActions.map((action) => {
                            const IconComponent = action.icon;
                            return (
                                <button
                                    key={action.id}
                                    onClick={() => router.push(action.href)}
                                    className="flex flex-col items-center gap-2 p-3 md:p-4 rounded-lg bg-background hover:bg-accent/10 transition-all border border-primary/10 hover:border-accent cursor-pointer"
                                >
                                    <IconComponent size={20} className="md:w-6 md:h-6 text-accent" />
                                    <span className="text-xs md:text-sm font-medium text-primary font-body text-center">
                                        {action.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* System Summary Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg border border-primary/10 p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 rounded-lg bg-accent/10 text-accent">
                                <Icons.layers size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-primary font-heading">Groups & Targeting</h3>
                                <p className="text-sm text-secondary font-body">Active assignment logic for user segments</p>
                            </div>
                        </div>
                        <button
                            onClick={() => router.push('/feedback-system/groups')}
                            className="w-full py-2.5 bg-background hover:bg-accent/5 text-primary text-sm font-semibold rounded-lg border border-primary/10 transition-all"
                        >
                            View All Groups
                        </button>
                    </div>

                    <div className="bg-white rounded-lg border border-primary/10 p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 rounded-lg bg-primary/10 text-primary">
                                <Icons.folder size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-primary font-heading">Feedback Types</h3>
                                <p className="text-sm text-secondary font-body">Trigger definitions and flow steps library</p>
                            </div>
                        </div>
                        <button
                            onClick={() => router.push('/feedback-system/types')}
                            className="w-full py-2.5 bg-background hover:bg-accent/5 text-primary text-sm font-semibold rounded-lg border border-primary/10 transition-all"
                        >
                            Manage Types
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
