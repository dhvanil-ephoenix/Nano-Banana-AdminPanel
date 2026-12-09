'use client';

import React from 'react';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useFeedbackGroupDetails } from '@/lib/hooks/useFeedbackGroupDetails';
import { useFeedbackAssignments } from '@/lib/hooks/useFeedbackAssignments';
import { AssignmentPanel } from '@/components/feedback-system/AssignmentPanel';
import { Icons } from '@/config/icons';
import { getImageUrl } from '@/lib/utils/image.utils';
import Link from 'next/link';


export default function ViewFeedbackGroupPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const {
        group,
        assignedTypes,
        creatorUser,
        updaterUser,
        isLoading,
        formatTimestamp
    } = useFeedbackGroupDetails(id);

    const {
        isProcessing,
        handleAddType,
        handleRemoveType,
        handleToggleAssignmentActive,
        availableTypes,
    } = useFeedbackAssignments(id);

    if (isLoading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
                </div>
            </AdminLayout>
        );
    }

    if (!group) {
        return (
            <AdminLayout>
                <div className="text-center py-16">
                    <p className="text-secondary font-body">Group not found.</p>
                    <Link href="/feedback-system/groups" className="text-accent text-sm mt-2 inline-block">← Back to Groups</Link>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="w-full space-y-6">
                <Breadcrumbs items={[{ label: 'Feedback System' }, { label: 'Groups', href: '/feedback-system/groups' }, { label: group.name }]} />

                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <Link href="/feedback-system/groups" className="flex items-center gap-2 text-secondary hover:text-primary mb-3 transition-colors w-fit">
                            <Icons.arrowLeft size={20} />
                            <span className="font-body text-sm">Back to Groups</span>
                        </Link>
                        <h1 className="text-4xl font-bold text-primary font-heading">Group Details</h1>
                        <p className="text-secondary mt-2 font-body">View and manage group assignments</p>
                    </div>
                    <Link
                        href={`/feedback-system/groups/edit/${id}`}
                        className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all "
                    >
                        <Icons.edit size={18} />
                        <span>Edit Group</span>
                    </Link>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-lg border border-primary/10 overflow-hidden ">
                    {/* Premium Header Section */}
                    <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
                        <div className="flex items-center gap-6">
                            <div className="w-32 h-32 rounded-full bg-accent/20 border-4 border-white shadow-lg flex items-center justify-center shrink-0">
                                <Icons.feedback_2 size={48} className="text-accent" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-3xl font-bold text-primary font-heading">{group.name}</h2>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${group.isActive ? 'bg-accent/20 text-primary border-accent/20' : 'bg-secondary/10 text-secondary border-secondary/20'}`}>
                                        {group.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <p className="text-lg text-secondary font-body leading-relaxed max-w-2xl">
                                    {group.description || 'No description provided for this group.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Meta Grid Section */}
                    <div className="p-8">
                        <h3 className="text-lg font-bold text-primary font-heading mb-6 tracking-tight">Configuration & Audit</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                            {/* Priority */}
                            <div className="bg-background rounded-lg p-4 border border-primary/10">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
                                        <Icons.chart size={20} className="text-secondary" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-secondary font-body mb-1">Priority Level</p>
                                        <p className="text-base font-semibold text-primary font-body">Level {group.priority}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Created By */}
                            <div className="bg-background rounded-lg p-4 border border-primary/10">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
                                        <Icons.users size={20} className="text-accent" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-secondary font-body mb-1">Created By</p>
                                        <div className="flex items-center gap-2">
                                            {creatorUser ? (
                                                <>
                                                    {getImageUrl(creatorUser.image) ? (
                                                        <img src={getImageUrl(creatorUser.image)} alt={creatorUser.name || 'User'} className="w-6 h-6 rounded-full object-cover border border-accent/20" />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
                                                            <Icons.users size={12} className="text-accent" />
                                                        </div>
                                                    )}
                                                    <p className="text-base font-semibold text-primary font-body">{creatorUser.name}</p>
                                                </>
                                            ) : (
                                                <p className="text-base font-semibold text-primary font-body">System Admin</p>
                                            )}
                                        </div>
                                        <p className="text-xs text-secondary font-body mt-1">{formatTimestamp(group.createdAt)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Latest Update */}
                            <div className="bg-background rounded-lg p-4 border border-primary/10">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
                                        <Icons.clock size={20} className="text-secondary" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-secondary font-body mb-1">Latest Update</p>
                                        {group.updatedBy ? (
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    {getImageUrl(updaterUser?.image) ? (
                                                        <img src={getImageUrl(updaterUser?.image)} alt={updaterUser?.name || 'User'} className="w-6 h-6 rounded-full object-cover border border-secondary/20" />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center">
                                                            <Icons.users size={12} className="text-secondary" />
                                                        </div>
                                                    )}
                                                    <p className="text-base font-semibold text-primary font-body">{updaterUser?.name || 'System Admin'}</p>
                                                </div>
                                                <p className="text-xs text-secondary font-body">
                                                    {formatTimestamp(group.updatedAt)}
                                                </p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-base font-semibold text-primary font-body">No updates yet</p>
                                                <p className="text-xs text-secondary font-body">Original version</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Assignment Panel */}
                <div className="bg-white rounded-lg border border-primary/10 p-8 ">
                    <div className="mb-6 pb-6 border-b border-primary/10 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-primary font-heading tracking-tight">Active Assignments</h2>
                            <p className="text-secondary text-sm mt-1 font-body">Individual type overrides will be applied here.</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-background rounded-lg border border-primary/5">
                            <Icons.layers size={16} className="text-secondary" />
                            <span className="text-xs font-bold text-primary font-body">{assignedTypes.length} Active Types</span>
                        </div>
                    </div>
                    <AssignmentPanel
                        assignedTypes={assignedTypes}
                        availableTypes={availableTypes}
                        isProcessing={isProcessing}
                        onAdd={handleAddType}
                        onRemove={handleRemoveType}
                        onToggle={handleToggleAssignmentActive}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
