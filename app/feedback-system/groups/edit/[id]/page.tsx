'use client';

import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useEditFeedbackGroupForm } from '@/lib/hooks/useEditFeedbackGroupForm';
import { useFeedbackAssignments } from '@/lib/hooks/useFeedbackAssignments';
import { AssignmentPanel } from '@/components/feedback-system/AssignmentPanel';
import { Icons } from '@/config/icons';
import Link from 'next/link';
import FormInput from '@/components/users/utils/FormInput';
import FormSelect from '@/components/users/utils/FormSelect';
import FormActions from '@/components/users/utils/FormActions';
import ErrorMessage from '@/components/users/utils/ErrorMessage';

export default function EditFeedbackGroupPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const {
        form,
        updateField,
        isLoading,
        isSubmitting,
        error,
        handleSubmit,
        handleCancel,
    } = useEditFeedbackGroupForm(id);

    const {
        assignedTypes,
        availableTypes,
        isProcessing,
        handleAddType,
        handleRemoveType,
        handleToggleAssignmentActive,
    } = useFeedbackAssignments(id);

    if (isLoading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent" />
                </div>
            </AdminLayout>
        );
    }



    return (
        <AdminLayout>
            <div className="w-full">
                <Breadcrumbs
                    items={[
                        { label: 'Feedback System' },
                        { label: 'Groups', href: '/feedback-system/groups' },
                        { label: 'Edit Group' },
                    ]}
                />

                {/* Page Header (matching User Edit) */}
                <div className="mb-6">
                    <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
                    >
                        <Icons.arrowLeft size={20} />
                        <span className="font-body text-sm">Back to Groups</span>
                    </button>
                    <h1 className="text-4xl font-bold text-primary font-heading">
                        Edit Group
                    </h1>
                    <p className="text-secondary mt-2 font-body">
                        Update group settings and targeting.
                    </p>
                </div>

                {/* Main Form Card (matching User Edit) */}
                <div className="space-y-6">
                <div className="bg-white rounded-lg border border-primary/10 p-8 ">
                    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-8">

                        {/* Group Details Section */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-primary font-heading">Group Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput
                                    id="name"
                                    name="name"
                                    label="Group Name"
                                    value={form.name}
                                    onChange={(e) => updateField('name', e.target.value)}
                                    required
                                    placeholder="Enter group name"
                                />
                                <div className="grid grid-cols-1 gap-2">
                                <FormInput
                                    id="priority"
                                    name="priority"
                                    label="Priority Order"
                                    type="number"
                                    value={String(form.priority)}
                                    onChange={(e) => updateField('priority', Number(e.target.value))}
                                    required
                                    min={1}
                                    placeholder="1"
                                />

                                <div className="flex flex-col justify-end pb-1">
                                    <p className="text-xs text-secondary font-body italic">
                                        Note: Lower numbers indicate higher priority in the display sequence.
                                    </p>
                                </div>
                            </div>
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-semibold text-primary mb-2 font-body">
                                    Description
                                </label>
                                <textarea
                                    id="description"
                                    value={form.description}
                                    onChange={(e) => updateField('description', e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
                                    placeholder="Briefly describe the purpose of this group..."
                                />
                            </div>
                        </div>

                        {/* Status Section */}
                        <div className="border-t border-primary/10 pt-8 space-y-4">
                            <h3 className="text-xl font-bold text-primary font-heading">Availability</h3>
                            <div className="bg-background/50 rounded-xl p-6 border border-primary/5">
                                <label className="flex items-center gap-4 cursor-pointer group w-fit">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            id="isActive"
                                            checked={form.isActive}
                                            onChange={(e) => updateField('isActive', e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`w-12 h-6 rounded-full transition-all duration-200 flex items-center px-1 ${form.isActive ? 'bg-accent shadow-inner' : 'bg-secondary/20 border border-primary/10'}`}>
                                            <div className={`w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200 ${form.isActive ? 'translate-x-6' : 'translate-x-0'}`} />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-primary font-body group-hover:text-accent transition-colors">
                                            {form.isActive ? 'Active & Visible' : 'Inactive / Disabled'}
                                        </p>
                                        <p className="text-xs text-secondary font-body mt-0.5">
                                            {form.isActive
                                                ? 'This group and its assignments are visible to targeted users.'
                                                : 'This group is hidden from all users regardless of targeting settings.'}
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <ErrorMessage message={error || ''} />

                        <FormActions
                            loading={isSubmitting}
                            onCancel={handleCancel}
                            submitText="Save Changes"
                            loadingText="Saving..."
                            submitIcon="save"
                        />
                    </form>
                </div>

                {/* Assigned Types Section */}
                <div className="bg-white rounded-lg border border-primary/10 p-8">
                    <div className="mb-6 pb-6 border-b border-primary/10 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-primary font-heading tracking-tight">Assigned Types</h2>
                            <p className="text-secondary text-sm mt-1 font-body">Toggle to enable/disable individual types.</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-background rounded-lg border border-primary/5">
                            <Icons.layers size={16} className="text-secondary" />
                            <span className="text-xs font-bold text-primary font-body">{assignedTypes.length} Types</span>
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
            </div>
        </AdminLayout>
    );
}
