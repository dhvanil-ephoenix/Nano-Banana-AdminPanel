'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/store/hooks';
import { getFeedbackGroupById, updateFeedbackGroup } from '@/lib/services/feedback-group.service';
import { FeedbackGroup, UpdateFeedbackGroupInput } from '@/lib/types/feedback-dynamic.types';

interface FormState {
    name: string;
    description: string;
    isActive: boolean;
    priority: number;
}

export function useEditFeedbackGroupForm(groupId: string) {
    const router = useRouter();
    const { user } = useAppSelector((state) => state.auth);

    const [originalGroup, setOriginalGroup] = useState<FeedbackGroup | null>(null);
    const [form, setForm] = useState<FormState>({
        name: '',
        description: '',
        isActive: true,
        priority: 1,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!groupId) return;
        (async () => {
            try {
                setIsLoading(true);
                const data = await getFeedbackGroupById(groupId);
                if (!data) { setError('Group not found'); return; }
                setOriginalGroup(data);
                setForm({
                    name: data.name,
                    description: data.description ?? '',
                    isActive: data.isActive,
                    priority: data.priority,
                });
            } catch {
                setError('Failed to load group');
            } finally {
                setIsLoading(false);
            }
        })();
    }, [groupId]);

    const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const validate = (): string | null => {
        if (!form.name.trim()) return 'Group name is required.';
        if (form.priority < 1) return 'Priority must be at least 1.';
        return null;
    };

    const handleSubmit = async () => {
        if (!user) return;
        const validationError = validate();
        if (validationError) { setError(validationError); return; }
        try {
            setIsSubmitting(true);
            setError(null);
            const updates: UpdateFeedbackGroupInput = {
                name: form.name.trim(),
                description: form.description.trim(),
                isActive: form.isActive,
                priority: form.priority,
                updatedBy: user.id,
            };
            await updateFeedbackGroup(groupId, updates);
            router.push('/feedback-system/groups');
        } catch (err: any) {
            setError(err.message || 'Failed to update group');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        router.push('/feedback-system/groups');
    };

    return {
        form, updateField,
        originalGroup, isLoading, isSubmitting, error,
        handleSubmit, handleCancel,
    };
}
