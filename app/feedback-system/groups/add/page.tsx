'use client';

import { useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useAddFeedbackGroupForm } from '@/lib/hooks/useAddFeedbackGroupForm';
import { Icons } from '@/config/icons';
import FormInput from '@/components/users/utils/FormInput';
import FormSelect from '@/components/users/utils/FormSelect';
import FormActions from '@/components/users/utils/FormActions';
import ErrorMessage from '@/components/users/utils/ErrorMessage';
import { AssignmentSection } from '@/components/feedback-system/AssignmentSection';

export default function AddFeedbackGroupPage() {
    const {
        form,
        updateField,
        isSubmitting,
        error,
        handleSubmit,
        handleCancel,
        availableTypes,
        pendingTypes,
        typesLoading,
        addPendingType,
        removePendingType,
        handleToggleAssignment
    } = useAddFeedbackGroupForm();

    const [pickerOpen, setPickerOpen] = useState(false);
    const [typeSearch, setTypeSearch] = useState('');



    return (
        <AdminLayout>
            <div className="w-full">
                <Breadcrumbs
                    items={[
                        { label: 'Feedback System' },
                        { label: 'Groups', href: '/feedback-system/groups' },
                        { label: 'Add Group' },
                    ]}
                />

                {/* Page Header (matching User Add) */}
                <div className="mb-6">
                    <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
                    >
                        <Icons.arrowLeft size={20} />
                        <span className="font-body text-sm">Back to Groups</span>
                    </button>
                    <h1 className="text-4xl font-bold text-primary font-heading">
                        Add New Group
                    </h1>
                    <p className="text-secondary mt-2 font-body">
                        Create a feedback group and assign at least one feedback type.
                    </p>
                </div>

                {/* Main Form Card (matching User Add) */}
                <div className="bg-white rounded-lg border border-primary/10 p-8">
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
                                    placeholder="e.g. Premium Power Users"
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
                                    placeholder="Short description of this group's purpose..."
                                />
                            </div>
                        </div>


                        {/* Type Assignment Section */}
                        <AssignmentSection
                            assignedTypes={pendingTypes}
                            availableTypes={availableTypes}
                            loading={typesLoading}
                            isProcessing={isSubmitting}
                            onAdd={addPendingType}
                            onRemove={removePendingType}
                            onToggle={handleToggleAssignment}
                        />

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
                                                ? 'Group will be shown to users in the mobile app.'
                                                : 'Group is disabled and will not be shown to users.'}
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <ErrorMessage message={error || ''} />

                        <FormActions
                            loading={isSubmitting}
                            onCancel={handleCancel}
                            submitText="Create Group"
                            loadingText="Creating..."
                            submitIcon="check"
                        />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
