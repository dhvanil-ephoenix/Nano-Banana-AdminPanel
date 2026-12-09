'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/store/hooks';
import { getFeedbackTypeById, updateFeedbackType } from '@/lib/services/feedback-type.service';
import {
    FeedbackType,
    TriggerConfig,
    DisplayConfig,
    AppLocation,
    FlowStep,
    UpdateFeedbackTypeInput,
    FlowRedirectType,
} from '@/lib/types/feedback-dynamic.types';

export function useEditFeedbackTypeForm(typeId: string) {
    const router = useRouter();
    const { user } = useAppSelector((state) => state.auth);

    const [originalType, setOriginalType] = useState<FeedbackType | null>(null);
    const [key, setKey] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [trigger, setTrigger] = useState<TriggerConfig | null>(null);
    const [display, setDisplay] = useState<DisplayConfig | null>(null);
    const [appLocation, setAppLocation] = useState<AppLocation | null>(null);
    const [flow, setFlow] = useState<FlowStep[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Pre-fill from Firestore
    useEffect(() => {
        if (!typeId) return;
        (async () => {
            try {
                setIsLoading(true);
                const data = await getFeedbackTypeById(typeId);
                if (!data) {
                    setError('Feedback type not found');
                    return;
                }
                setOriginalType(data);
                setKey(data.key || '');
                setName(data.name);
                setDescription(data.description || '');
                setIsActive(data.isActive);
                setTrigger(data.trigger);
                setDisplay(data.display);
                setAppLocation(data.appLocation);
                setFlow(data.flow);
            } catch (err: any) {
                setError(err.message || 'Failed to load feedback type');
            } finally {
                setIsLoading(false);
            }
        })();
    }, [typeId]);

    const updateTrigger = (key: keyof TriggerConfig, value: any) =>
        setTrigger((prev) => prev ? { ...prev, [key]: value } : prev);

    const updateDisplay = (key: keyof DisplayConfig, value: any) =>
        setDisplay((prev) => prev ? { ...prev, [key]: value } : prev);

    const updateLocation = (key: keyof AppLocation, value: any) =>
        setAppLocation((prev) => prev ? { ...prev, [key]: value } : prev);

    const addFlowStep = () => {
        setFlow((prev) => [
            ...prev,
            {
                step: prev.length + 1,
                content: {
                    title: '',
                    description: '',
                    positiveButtonText: 'Yes',
                    negativeButtonText: 'No'
                },
                redirectOnPositive: { type: 'next_step' },
                redirectOnNegative: { type: 'dismiss' },
            },
        ]);
    };

    const removeFlowStep = (stepIndex: number) => {
        setFlow((prev) =>
            prev.filter((_, i) => i !== stepIndex).map((s, i) => ({ ...s, step: i + 1 }))
        );
    };

    const updateFlowStep = (stepIndex: number, key: keyof FlowStep, value: any) => {
        setFlow((prev) => prev.map((s, i) => (i === stepIndex ? { ...s, [key]: value } : s)));
    };

    const updateFlowStepContent = (stepIndex: number, contentKey: keyof FlowStep['content'], value: string) => {
        setFlow((prev) =>
            prev.map((s, i) => i === stepIndex ? { ...s, content: { ...s.content, [contentKey]: value } } : s)
        );
    };

    const updateFlowRedirect = (stepIndex: number, direction: 'redirectOnPositive' | 'redirectOnNegative', type: FlowRedirectType) => {
        setFlow((prev) => prev.map((s, i) => i === stepIndex ? { ...s, [direction]: { type } } : s));
    };

    const validate = (): string | null => {
        if (!key.trim()) return 'Key is required.';
        if (!name.trim()) return 'Type name is required.';
        if (!appLocation?.screenName?.trim()) return 'Screen name is required.';
        if (flow.length === 0) return 'At least one flow step is required.';
        for (const step of flow) {
            if (!step.content.title.trim()) return `Flow step ${step.step}: title is required.`;
            if (!step.content.positiveButtonText.trim()) return `Flow step ${step.step}: positive button text is required.`;
        }
        return null;
    };

    const handleSubmit = async () => {
        if (!user || !trigger || !display || !appLocation) return;
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        try {
            setIsSubmitting(true);
            setError(null);
            const updates: UpdateFeedbackTypeInput = {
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
                updatedBy: user.id,
            };
            await updateFeedbackType(typeId, updates);
            router.push('/feedback-system/types');
        } catch (err: any) {
            setError(err.message || 'Failed to update feedback type');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        router.push('/feedback-system/types');
    };

    return {
        originalType, isLoading, isSubmitting, error,
        key, setKey,
        name, setName,
        description, setDescription,
        isActive, setIsActive,
        trigger, updateTrigger,
        display, updateDisplay,
        appLocation, updateLocation,
        flow, addFlowStep, removeFlowStep, updateFlowStep, updateFlowStepContent, updateFlowRedirect,
        handleSubmit, handleCancel,
    };
}
