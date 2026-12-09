'use client';

import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useEditFeedbackTypeForm } from '@/lib/hooks/useEditFeedbackTypeForm';
import { FlowBuilder } from '@/components/feedback-system/FlowBuilder';
import { TriggerForm } from '@/components/feedback-system/TriggerForm';
import { LocationPicker } from '@/components/feedback-system/LocationPicker';
import { Icons } from '@/config/icons';
import { UserHeatmap } from '@/lib/types/feedback-dynamic.types';
import FormInput from '@/components/users/utils/FormInput';
import FormActions from '@/components/users/utils/FormActions';
import ErrorMessage from '@/components/users/utils/ErrorMessage';

//  Constants ────────────────────────────────────────────────────────────────

const HEATMAP_OPTIONS: { value: UserHeatmap; label: string; desc: string }[] = [
    { value: 'low', label: 'Low Intensity', desc: 'Casual / occasional users' },
    { value: 'medium', label: 'Medium Intensity', desc: 'Regular engaged users' },
    { value: 'high', label: 'High Intensity', desc: 'Power users, heavy usage' },
];

//  Page ─────────────────────────────────────────────────────────────────────

export default function EditFeedbackTypePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const {
        key, setKey, name, setName, description, setDescription, isActive, setIsActive,
        trigger, updateTrigger,
        display, updateDisplay,
        appLocation, updateLocation,
        flow, addFlowStep, removeFlowStep, updateFlowStep, updateFlowStepContent, updateFlowRedirect,
        isLoading, isSubmitting, error, handleSubmit, handleCancel,
    } = useEditFeedbackTypeForm(id);

    if (isLoading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent" />
                </div>
            </AdminLayout>
        );
    }

    // Data not available (e.g. not found or still null after load)
    if (!trigger || !display || !appLocation) {
        return (
            <AdminLayout>
                <div className="w-full">
                    <Breadcrumbs
                        items={[
                            { label: 'Feedback System' },
                            { label: 'Types Library', href: '/feedback-system/types' },
                            { label: 'Edit Type' },
                        ]}
                    />
                    <div className="flex flex-col items-center justify-center h-96 bg-white rounded-lg border border-primary/10 mt-6">
                        <Icons.alert size={48} className="text-secondary/30 mb-4" />
                        <p className="text-secondary font-body font-medium">{error ?? 'Feedback type not found.'}</p>
                        <button
                            onClick={handleCancel}
                            className="mt-6 text-accent hover:underline font-body text-sm flex items-center gap-2"
                        >
                            <Icons.arrowLeft size={16} />
                            Back to Types Library
                        </button>
                    </div>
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
                        { label: 'Types Library', href: '/feedback-system/types' },
                        { label: 'Edit Type' },
                    ]}
                />

                {/* Page Header (matching User Edit) */}
                <div className="mb-6">
                    <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
                    >
                        <Icons.arrowLeft size={20} />
                        <span className="font-body text-sm">Back to Types Library</span>
                    </button>
                    <h1 className="text-4xl font-bold text-primary font-heading">
                        Edit Feedback Type
                    </h1>
                    <p className="text-secondary mt-2 font-body">
                        Modify trigger rules, display intensity, and interaction flow for this feedback type.
                    </p>
                </div>

                {/* Main Form Card (matching User Edit) */}
                <div className="bg-white rounded-lg border border-primary/10 p-8 ">
                    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-8">

                        {/* Basic Info Section */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-primary font-heading">Basic Information</h3>
                            <div className="grid grid-cols-1 gap-6">
                                <FormInput
                                    id="key"
                                    name="key"
                                    label="System Key"
                                    value={key}
                                    onChange={(e) => setKey(e.target.value)}
                                    required
                                    placeholder="e.g. post_gen_rating"
                                />

                                <FormInput
                                    id="name"
                                    name="name"
                                    label="Type Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    placeholder="e.g. Post-generation positive ask"
                                />

                                <div>
                                    <label htmlFor="description" className="block text-sm font-semibold text-primary mb-2 font-body">
                                        Description
                                    </label>
                                    <textarea
                                        id="description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows={3}
                                        className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
                                        placeholder="Short description of this type's purpose..."
                                    />
                                    <p className="text-xs text-secondary font-body mt-2 italic">
                                        Use a descriptive name and summary - this appears in admin dashboards and group assignments.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Trigger Configuration Section */}
                        <div className="border-t border-primary/10 pt-8 space-y-6">
                            <h3 className="text-xl font-bold text-primary font-heading">Trigger Rules</h3>
                            <TriggerForm trigger={trigger} onChange={updateTrigger} />
                        </div>

                        {/* Display & User Targeting Section */}
                        <div className="border-t border-primary/10 pt-8 space-y-8">
                            <h3 className="text-xl font-bold text-primary font-heading">Display & Intensity</h3>



                            {/* Heatmap Intensity */}
                            <div>
                                <p className="text-sm font-semibold text-primary mb-4 font-body">Targeted User Heatmap</p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {HEATMAP_OPTIONS.map((h) => (
                                        <label
                                            key={h.value}
                                            className={`flex flex-col p-4 border rounded-xl cursor-pointer transition-all ${display.userHeatmap === h.value
                                                ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                                : 'border-primary/10 hover:border-primary/20 bg-background/50'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${h.value === 'low' ? 'bg-blue-100 text-blue-600' :
                                                    h.value === 'medium' ? 'bg-orange-100 text-orange-600' :
                                                        'bg-red-100 text-red-600'
                                                    }`}>
                                                    {h.value}
                                                </span>
                                                <input
                                                    type="radio"
                                                    name="userHeatmap"
                                                    checked={display.userHeatmap === h.value}
                                                    onChange={() => updateDisplay('userHeatmap', h.value)}
                                                    className="sr-only"
                                                />
                                                {display.userHeatmap === h.value && <Icons.check size={16} className="text-accent" />}
                                            </div>
                                            <p className={`text-sm font-bold font-body ${display.userHeatmap === h.value ? 'text-primary' : 'text-secondary'}`}>
                                                {h.label}
                                            </p>
                                            <p className="text-[10px] text-secondary/70 font-body leading-tight mt-1">
                                                {h.desc}
                                            </p>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Location Section */}
                        <div className="border-t border-primary/10 pt-8 space-y-6">
                            <h3 className="text-xl font-bold text-primary font-heading">Application Location (For Development Purpose)</h3>
                            <LocationPicker location={appLocation} onChange={updateLocation} />
                        </div>

                        {/* User Flow Builder Section */}
                        <div className="border-t border-primary/10 pt-8 space-y-6">
                            <h3 className="text-xl font-bold text-primary font-heading">User Interaction Flow</h3>
                            <FlowBuilder
                                flow={flow}
                                onAddStep={addFlowStep}
                                onRemoveStep={removeFlowStep}
                                onUpdateStep={updateFlowStep}
                                onUpdateContent={updateFlowStepContent}
                                onUpdateRedirect={updateFlowRedirect}
                            />
                        </div>

                        {/* Availability Section (matching User Edit status style) */}
                        <div className="border-t border-primary/10 pt-8 space-y-4">
                            <h3 className="text-xl font-bold text-primary font-heading">Availability</h3>
                            <div className="bg-background/50 rounded-xl p-6 border border-primary/5">
                                <label className="flex items-center gap-4 cursor-pointer group w-fit">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={isActive}
                                            onChange={(e) => setIsActive(e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`w-12 h-6 rounded-full transition-all duration-200 flex items-center px-1 ${isActive ? 'bg-accent shadow-inner' : 'bg-secondary/20 border border-primary/10'}`}>
                                            <div className={`w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200 ${isActive ? 'translate-x-6' : 'translate-x-0'}`} />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-primary font-body group-hover:text-accent transition-colors">
                                            {isActive ? 'Active & Discoverable' : 'Inactive / Hidden'}
                                        </p>
                                        <p className="text-xs text-secondary font-body mt-0.5">
                                            {isActive
                                                ? 'Feedback type will be available for group assignments.'
                                                : 'This type is currently disabled and won\'t be triggered.'}
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <ErrorMessage message={error} />

                        <div className="flex flex-col gap-4">
                            <FormActions
                                loading={isSubmitting}
                                onCancel={handleCancel}
                                submitText="Update Feedback Type"
                                loadingText="Updating..."
                                submitIcon="save"
                            />
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
