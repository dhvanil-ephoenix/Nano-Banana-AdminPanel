'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/store/hooks';
import { createFeedbackType } from '@/lib/services/feedback-type.service';
import {
    CreateFeedbackTypeInput,
    TriggerConfig,
    DisplayConfig,
    AppLocation,
    FlowStep,
    UserHeatmap,
    FlowRedirectType,
} from '@/lib/types/feedback-dynamic.types';

//  Default builders ─────────────────────────────────────────────────────

const defaultTrigger = (): TriggerConfig => ({
    frequency: 1,
    cooldownHours: 24,
    maxShowCount: -1,
});

const defaultDisplay = (): DisplayConfig => ({
    userHeatmap: 'medium',
});

const defaultLocation = (): AppLocation => ({
    screenName: '',
    notes: '',
});

const defaultFlowStep = (step: number): FlowStep => ({
    step,
    content: {
        title: '',
        description: '',
        positiveButtonText: 'Yes',
        negativeButtonText: 'No',
    },
    redirectOnPositive: { type: 'next_step' },
    redirectOnNegative: { type: 'dismiss' },
});

//  Hook 

export function useAddFeedbackTypeForm() {
    const router = useRouter();
    const { user } = useAppSelector((state) => state.auth);

    const [key, setKey] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [trigger, setTrigger] = useState<TriggerConfig>(defaultTrigger());
    const [display, setDisplay] = useState<DisplayConfig>(defaultDisplay());
    const [appLocation, setAppLocation] = useState<AppLocation>(defaultLocation());
    const [flow, setFlow] = useState<FlowStep[]>([defaultFlowStep(1)]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    //  Trigger helpers ────────────────────────────────────────────────────
    const updateTrigger = (key: keyof TriggerConfig, value: any) =>
        setTrigger((prev) => ({ ...prev, [key]: value }));

    //  Display helpers ────────────────────────────────────────────────────
    const updateDisplay = (key: keyof DisplayConfig, value: any) =>
        setDisplay((prev) => ({ ...prev, [key]: value }));

    //  Location helpers ───────────────────────────────────────────────────
    const updateLocation = (key: keyof AppLocation, value: any) =>
        setAppLocation((prev) => ({ ...prev, [key]: value }));

    //  Flow helpers ───────────────────────────────────────────────────────
    const addFlowStep = () => {
        setFlow((prev) => [...prev, defaultFlowStep(prev.length + 1)]);
    };

    const removeFlowStep = (stepIndex: number) => {
        setFlow((prev) =>
            prev
                .filter((_, i) => i !== stepIndex)
                .map((s, i) => ({ ...s, step: i + 1 })) // Re-number
        );
    };

    const updateFlowStep = (stepIndex: number, key: keyof FlowStep, value: any) => {
        setFlow((prev) =>
            prev.map((s, i) => (i === stepIndex ? { ...s, [key]: value } : s))
        );
    };

    const updateFlowStepContent = (
        stepIndex: number,
        contentKey: keyof FlowStep['content'],
        value: string
    ) => {
        setFlow((prev) =>
            prev.map((s, i) =>
                i === stepIndex ? { ...s, content: { ...s.content, [contentKey]: value } } : s
            )
        );
    };

    const updateFlowRedirect = (
        stepIndex: number,
        direction: 'redirectOnPositive' | 'redirectOnNegative',
        type: FlowRedirectType
    ) => {
        setFlow((prev) =>
            prev.map((s, i) =>
                i === stepIndex ? { ...s, [direction]: { type } } : s
            )
        );
    };

    //  Validation ─────────────────────────────────────────────────────────
    const validate = (): string | null => {
        if (!key.trim()) return 'Key is required.';
        if (!name.trim()) return 'Type name is required.';
        if (!appLocation.screenName.trim()) return 'Screen name is required.';
        if (flow.length === 0) return 'At least one flow step is required.';
        for (const step of flow) {
            if (!step.content.title.trim()) {
                return `Flow step ${step.step}: title is required.`;
            }
            if (!step.content.positiveButtonText.trim()) {
                return `Flow step ${step.step}: positive button text is required.`;
            }
        }
        return null;
    };

    //  Submit & Cancel ───────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (!user) return;
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        try {
            setIsSubmitting(true);
            setError(null);
            const input: CreateFeedbackTypeInput = {
                key: key.trim(),
                name: name.trim(),
                description: description.trim(),
                isActive,
                trigger,
                display,
                appLocation: {
                    ...appLocation,
                    screenName: appLocation.screenName.trim(),
                    notes: appLocation.notes.trim(),
                },
                flow,
                createdBy: user.id,
            };
            await createFeedbackType(input);
            router.push('/feedback-system/types');
        } catch (err: any) {
            setError(err.message || 'Failed to create feedback type');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        router.push('/feedback-system/types');
    };

    return {
        // Core fields
        key, setKey,
        name, setName,
        description, setDescription,
        isActive, setIsActive,
        // Trigger
        trigger, updateTrigger,
        // Display
        display, updateDisplay,
        // Location
        appLocation, updateLocation,
        // Flow builder
        flow,
        addFlowStep, removeFlowStep,
        updateFlowStep, updateFlowStepContent, updateFlowRedirect,
        // Submit & Actions
        isSubmitting, error, handleSubmit, handleCancel,
    };
}
