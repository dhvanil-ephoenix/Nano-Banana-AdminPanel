'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useFeedbackTypeDetails } from '@/lib/hooks/useFeedbackTypeDetails';
import { Icons } from '@/config/icons';
import Link from 'next/link';
import {
    FlowStep,
} from '@/lib/types/feedback-dynamic.types';
import UserFlowSection from '@/components/feedback-system/types/view/UserFlowSection';
import TypeHeader from '@/components/feedback-system/types/view/TypeHeader';
import TypeInfoGrid from '@/components/feedback-system/types/view/TypeInfoGrid';

export default function ViewFeedbackTypePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const { type, isLoading, creatorUser, updaterUser } = useFeedbackTypeDetails(id);

    const formatTimestamp = (timestamp: any) => {
        if (!timestamp) return '-';
        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            return date.toLocaleString();
        } catch {
            return '-';
        }
    };

    if (isLoading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
                </div>
            </AdminLayout>
        );
    }

    if (!type) {
        return (
            <AdminLayout>
                <div className="w-full space-y-6">
                    <Breadcrumbs
                        items={[
                            { label: 'Feedback System' },
                            { label: 'Types', href: '/feedback-system/types' },
                            { label: 'View Type' }
                        ]}
                    />
                    <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
                        <div className="flex items-center gap-2">
                            <Icons.alert size={20} className="text-secondary" />
                            <p className="text-secondary font-body">Feedback type not found</p>
                        </div>
                    </div>
                    <Link
                        href="/feedback-system/types"
                        className="mt-4 flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10 w-fit"
                    >
                        <Icons.arrowLeft size={20} />
                        <span>Back to Types</span>
                    </Link>
                </div>
            </AdminLayout>
        );
    }

    const handleEdit = () => {
        router.push(`/feedback-system/types/edit/${id}`);
    };

    const handleBack = () => {
        router.push('/feedback-system/types');
    };

    return (
        <AdminLayout>
            <div className="w-full space-y-6">
                <Breadcrumbs
                    items={[
                        { label: 'Feedback System' },
                        { label: 'Types', href: '/feedback-system/types' },
                        { label: type.name },
                    ]}
                />

                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <button
                            onClick={handleBack}
                            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors w-fit"
                        >
                            <Icons.arrowLeft size={20} />
                            <span className="font-body text-sm">Back to Types</span>
                        </button>
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-bold text-primary font-heading">
                                Type Details
                            </h1>
                            {!type.isActive && (
                                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-secondary/20 text-secondary border border-secondary/30">
                                    <Icons.bellOff size={16} className="mr-1.5" />
                                    Inactive
                                </span>
                            )}
                        </div>
                        <p className="text-secondary mt-2 font-body">
                            View feedback type configuration
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleEdit}
                            className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all cursor-pointer"
                        >
                            <Icons.edit size={20} />
                            <span>Edit Type</span>
                        </button>
                    </div>
                </div>

                {/* Main Card View */}
                <div className="bg-white rounded-lg border border-primary/10 overflow-hidden ">
                    {/* Header Gradient Section */}
                    <TypeHeader type={type} onEdit={handleEdit} />

                    {/* Information Sections */}
                    <div className="p-8 space-y-12">
                        <TypeInfoGrid
                            type={type}
                            creatorUser={creatorUser}
                            updaterUser={updaterUser}
                            formatTimestamp={formatTimestamp}
                        />

                        {/* Section 2: User Flow Steps */}
                        <div className="pt-4">
                            <h3 className="text-xl font-bold text-primary font-heading mb-6 flex items-center gap-2">
                                <Icons.cornerDownRight size={22} className="text-secondary" />
                                User Flow ({type.flow.length} step{type.flow.length !== 1 ? 's' : ''})
                            </h3>
                            <UserFlowSection flow={type.flow} />
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
